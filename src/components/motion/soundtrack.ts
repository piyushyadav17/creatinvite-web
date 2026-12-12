import {
  AudioBufferSource, BlobSource, BufferTarget, canEncodeAudio, EncodedPacketSink,
  EncodedVideoPacketSource, Input, Mp4InputFormat, Mp4OutputFormat, Output,
} from "mediabunny";

const rate = 44100;

// Check duration before decoding, especially for compressed recordings on phones.
async function checkSong(file:File) {
  const player=document.createElement("audio");
  const url=URL.createObjectURL(file);
  try {
    await new Promise<void>((resolve,reject)=>{
      player.onloadedmetadata=()=>resolve();
      player.onerror=()=>reject(Error("Unsupported recording"));
      player.preload="metadata";
      player.src=url;
    });
    if(!(player.duration>0 && player.duration<=600))throw Error("Invalid duration");
  } finally {
    player.removeAttribute("src");
    player.load();
    URL.revokeObjectURL(url);
  }
}

async function arrange(file:File,seconds:number){
  const context=new OfflineAudioContext(2,Math.ceil(rate*seconds),rate);
  const source=context.createBufferSource();
  source.buffer=await context.decodeAudioData(await file.arrayBuffer());
  source.loop=true;
  const gain=context.createGain();
  gain.gain.setValueAtTime(0,0).linearRampToValueAtTime(.88,.25)
    .setValueAtTime(.88,seconds-.8).linearRampToValueAtTime(0,seconds);
  source.connect(gain).connect(context.destination);
  source.start();
  return context.startRendering();
}

// Remux the original AVC packets with only the part of the song used by the invite.
// A single local clip keeps seeking, playback, MP4 and the offline guest file in sync.
export async function soundtrack(file:File,url:string,signal:AbortSignal){
  await checkSong(file);
  const response=await fetch(url,{signal});
  if(!response.ok)throw Error("Missing film");
  const input=new Input({source:new BlobSource(await response.blob()),formats:[new Mp4InputFormat()]});
  const output=new Output({format:new Mp4OutputFormat({fastStart:"in-memory"}),target:new BufferTarget()});
  try{
    const track=await input.getPrimaryVideoTrack();
    const decoderConfig=await track?.getDecoderConfig();
    if(!track||!decoderConfig)throw Error("Missing track");
    const recording=await arrange(file,await track.computeDuration());
    signal.throwIfAborted();
    if(!await canEncodeAudio("aac",{sampleRate:rate,numberOfChannels:2,bitrate:128000})){
      const {registerAacEncoder}=await import("@mediabunny/aac-encoder");
      registerAacEncoder();
    }
    const video=new EncodedVideoPacketSource("avc");
    const audio=new AudioBufferSource({codec:"aac",bitrate:128000});
    output.addVideoTrack(video);
    output.addAudioTrack(audio);
    await output.start();
    const copy=async()=>{
      for await(const packet of new EncodedPacketSink(track).packets()){
        signal.throwIfAborted();
        await video.add(packet,{decoderConfig});
      }
      video.close();
    };
    await Promise.all([copy(),audio.add(recording).then(()=>audio.close())]);
    signal.throwIfAborted();
    await output.finalize();
    return new Blob([output.target.buffer!],{type:"video/mp4"});
  }catch(error){
    if(output.state==="started")await output.cancel();
    throw error;
  }finally{input.dispose()}
}
