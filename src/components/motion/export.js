import {Input,BlobSource,Mp4InputFormat,Output,Mp4OutputFormat,BufferTarget,VideoSampleSink,CanvasSource,EncodedAudioPacketSource,EncodedPacketSink} from 'mediabunny'
import {art} from '../../../public/motion/art.js'
export async function movie(blob,id,d,audio,progress,signal,qr){
 const input=new Input({source:new BlobSource(blob),formats:[new Mp4InputFormat()]})
 const output=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target:new BufferTarget()})
 const track=await input.getPrimaryVideoTrack(),sound=audio?await input.getPrimaryAudioTrack():null
 const duration=await input.computeDuration()
 const c=document.createElement('canvas');c.width=id==='garden'?810:720;c.height=id==='garden'?1440:1280
 const ctx=c.getContext('2d',{alpha:false})
 const video=new CanvasSource(c,{codec:'avc',bitrate:2900000,keyFrameInterval:2})
 output.addVideoTrack(video,{frameRate:30})
 const music=sound?new EncodedAudioPacketSource('aac'):null
 if(music)output.addAudioTrack(music)
 try{
  await output.start()
  const packets=sound?new EncodedPacketSink(sound).packets():null
  let packet=await packets?.next(),config=sound?await sound.getDecoderConfig():null
  async function copyAudio(t){
   while(packet&&!packet.done&&packet.value.timestamp<=t){
    await music.add(packet.value,{decoderConfig:config});packet=await packets.next()
   }
  }
  for await(const sample of new VideoSampleSink(track).samples()){
   try{
    signal.throwIfAborted()
    const t=sample.timestamp
    sample.draw(ctx,0,0,c.width,c.height);art(ctx,t,d,id,qr)
    await video.add(t,sample.duration);await copyAudio(t)
    progress(Math.floor(99*t/duration))
   }finally{sample.close()}
  }
  await copyAudio(Infinity)
  await output.finalize()
  return new Blob([output.target.buffer],{type:'video/mp4'})
 }catch(e){if(output.state==='started')await output.cancel();throw e}
 finally{input.dispose()}
}
