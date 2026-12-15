import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Contact shading from the same depth buffer as the visible surfaces. Keep
// cutouts in the fan grilles and shadows between the individual heatsink fins.
export function contactPass(renderer,scene,camera){
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
 const target=new T.WebGLRenderTarget(1,1,{
  depthTexture:depth,samples:Math.min(4,renderer.capabilities.maxSamples),
  colorSpace:T.SRGBColorSpace
 })
 const size=new T.Vector2()
 const shader=new T.ShaderMaterial({
  depthWrite:false,depthTest:false,
  uniforms:{
   colorMap:{value:target.texture},depthMap:{value:depth},
   size:{value:size},invProjection:{value:camera.projectionMatrixInverse}
  },
  vertexShader:`
   varying vec2 vUv;
   void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
   varying vec2 vUv;
   uniform sampler2D colorMap,depthMap;
   uniform vec2 size;
   uniform mat4 invProjection;
   vec3 positionAt(vec2 p){
    vec4 v=invProjection*vec4(p*2.-1.,texture2D(depthMap,p).r*2.-1.,1.);
    return v.xyz/v.w;
   }
   void main(){
    vec3 rgb=texture2D(colorMap,vUv).rgb;
    vec3 p=positionAt(vUv);
    vec2 pixel=1./size;
    vec3 right=positionAt(vUv+vec2(pixel.x,0.))-p;
    vec3 left=p-positionAt(vUv-vec2(pixel.x,0.));
    vec3 up=positionAt(vUv+vec2(0.,pixel.y))-p;
    vec3 down=p-positionAt(vUv-vec2(0.,pixel.y));
    vec3 n=normalize(cross(abs(right.z)<abs(left.z)?right:left,abs(up.z)<abs(down.z)?up:down));
    float radius=clamp(.52*size.y/(-p.z*invProjection[1][1]),6.,110.);
    float angle=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 d=vec2(cos(angle),sin(angle));
    float shadow=0.;
    for(int i=0;i<20;i++){
     float t=(float(i)+1.)*.05;
     vec3 delta=positionAt(vUv+d*pixel*(1.5+t*t*radius))-p;
     float r=length(delta);
     shadow+=max(dot(n,delta)/max(.001,r)-.09,0.)*(1.-smoothstep(.14,1.08,r));
     d=mat2(-.73737,.67549,-.67549,-.73737)*d;
    }
    rgb*=exp(-.32*shadow);
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
   }`
 })
 const quad=new FullScreenQuad(shader)
 let usable=true
 return {
  render(){
   renderer.getDrawingBufferSize(size)
   if(!usable)return renderer.render(scene,camera)
   target.setSize(size.x,size.y)
   renderer.setRenderTarget(target)
   const gl=renderer.getContext()
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
    usable=false;renderer.setRenderTarget(null);return renderer.render(scene,camera)
   }
   renderer.render(scene,camera)
   renderer.setRenderTarget(null);quad.render(renderer)
  },
  dispose(){target.dispose();shader.dispose();quad.dispose()}
 }
}
