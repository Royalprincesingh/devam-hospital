import {NextResponse} from 'next/server';
import {readUploadedMedia} from '../../../../lib/server/media-store';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(_req,{params}){
 const {file}=await params;
 const item=await readUploadedMedia(file);
 if(!item)return NextResponse.json({error:'Not found.'},{status:404});
 return new NextResponse(item.buf,{
  status:200,
  headers:{
   'Content-Type':item.mime,
   'X-Content-Type-Options':'nosniff',
   'Cache-Control':'public, max-age=31536000, immutable'
  }
 });
}
