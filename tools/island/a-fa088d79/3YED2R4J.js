import{C as j,H as Z,L as pt,M as xt,a as ct,b as q,f as V,g as mt,h as B,p as W,q as dt,r as I,s as D,t as U,u as X}from"./V2CBQIIV.js";import{a as b}from"./43SIZ7NO.js";import{a as $,c as g,f as S,u as G,v as ut}from"./MBTZJWVX.js";import{A as _,R as ft,ba as ht,c as it,h as nt,j as st,t as h,v as F,x as lt,y as A}from"./FQMRIQNK.js";var Ct=t=>{k.uTide.value=t},At=(t,u)=>{k.uLand.value[t]=u},$t=()=>vt({x0:-31,z0:-31,w:70,d:62,step:62/280,at:Z});function St(t){let u=Math.min(t.x-t.r-9,t.path[0][0]-3),c=Math.max(t.x+t.r+9,t.path[0][0]+3),l=Math.min(t.z-t.r-9,t.path[0][1]-3),f=Math.max(t.z+t.r+9,t.path[0][1]+3);return vt({x0:u,z0:l,w:c-u,d:f-l,step:.31,at:(p,r)=>t.pond&&D(t,p,r)>3?U(t,p,r):Math.max(Z(p,r),U(t,p,r)),land:t})}function vt({x0:t,z0:u,w:c,d:l,step:f,at:p,land:r}){let M=Math.round(c/f),d=Math.round(l/f),i=M+1,m=new Float32Array(i*(d+1)),J=new Float32Array(i*(d+1)*3),K=new Float32Array(i*(d+1)*3),Q=new Float32Array(i*(d+1)*3),Y=new Float32Array(i*(d+1)*4),R=(o,a)=>m[$(a,0,d)*i+$(o,0,M)];for(let o=0;o<=d;o++)for(let a=0;a<=M;a++)m[o*i+a]=p(t+a*f,u+o*f);let x=Object.fromEntries(Object.entries(b).map(([o,a])=>[o,new h(a)])),w=new h,N=new h,H=new st;for(let o=0;o<=d;o++)for(let a=0;a<=M;a++){let e=o*i+a,n=t+a*f,s=u+o*f,y=m[e];J.set([n,y,s],e*3),H.set(R(a-1,o)-R(a+1,o),2*f,R(a,o-1)-R(a,o+1)).normalize(),K.set([H.x,H.y,H.z],e*3);let L=Math.atan2(s,n),tt=Math.hypot(n,s),gt=r?Math.max(V(L)-tt,D(r,n,s)-3):V(L)-tt,wt=1-H.y,et=S(n*.22+40,s*.22+9),ot=S(n*.9+3,s*.9+70);w.copy(x.sand).lerp(x.sandWet,g(y,.3,-.15)),w.lerp(N.copy(x.seaShallow),g(y,-.3,-2.6)*.7);let P=g(gt,-.1,.45);P>0&&(N.copy(x.grass).lerp(x.grassDeep,g(et,.55,.85)*.75).lerp(x.grassLight,g(et,.42,.15)*.7).lerp(x.grassLight,ot*.18),w.lerp(N,P));let Et=(ot-.5)*.3,v=Math.min(xt(n,s),r?X(r,n,s):99)-.85;for(let C of mt)v=Math.min(v,Math.hypot(n-C.x,s-C.z)-C.r+.3);v=Math.min(v,pt(n,s)),v=Math.min(v+Et,Math.hypot(n-B.x,s-B.z)-B.r-.15),P<.5&&(v=9);let at=r?.pond?Math.min(W(n,s),Math.hypot((n-r.pond.x)/r.pond.rx,(s-r.pond.z)/r.pond.rz)):W(n,s);at<1.12&&w.lerp(x.earthDeep,g(at,1.12,.95)*.8);let rt=0;for(let[C,Tt]of[[3,0],[-3,0],[0,3],[0,-3],[6,0],[-6,0],[0,6],[0,-6]])rt+=$(R(a+C,o+Tt)-y,0,1.6);Y.set([wt*g(y,.3,.44),v,S(n*.7,y*2.4,s*.7),1-Math.min(.3,rt*.05)],e*4),Q.set([w.r,w.g,w.b],e*3)}let O=[];for(let o=0;o<d;o++)for(let a=0;a<M;a++){let e=o*i+a;if(!(!r&&Math.max(m[e],m[e+1],m[e+i],m[e+i+1])<-3.2)){if(r){let n=t+(a+.5)*f,s=u+(o+.5)*f;if(D(r,n,s)<-8&&X(r,n,s)>1.7)continue}Math.abs(m[e]-m[e+i+1])<Math.abs(m[e+1]-m[e+i])?O.push(e,e+i,e+i+1,e,e+i+1,e+1):O.push(e,e+i,e+1,e+1,e+i,e+i+1)}}let E=new lt;E.setAttribute("position",new F(J,3)),E.setAttribute("normal",new F(K,3)),E.setAttribute("color",new F(Q,3)),E.setAttribute("aGlow",new F(new Float32Array(i*(d+1)),1)),E.setAttribute("aField",new F(Y,4)),E.setIndex(O);let z=o=>({value:new h(b[o])}),T=new A(E,ut({},{uniforms:{gPath:z("path"),gEdge:z("pathEdge"),gA:z("earth"),gB:z("earthDeep"),gC:z("earthLight")},head:`varying vec4 vField; uniform vec3 gPath, gEdge, gA, gB, gC;
`,body:`
      float aa = max(fwidth(vField.y), .04);
      diffuseColor.rgb = mix(diffuseColor.rgb, gEdge, (1. - smoothstep(.2 - aa, .2 + aa, vField.y)) * .9);
      diffuseColor.rgb = mix(diffuseColor.rgb, gPath, 1. - smoothstep(-aa, aa, vField.y));
      float sa = max(fwidth(vField.x), .012);
      vec3 earth = mix(mix(gA, gB, smoothstep(.55, .85, vField.z) * .55), gC, (1. - smoothstep(.15, .4, vField.z)) * .5);
      diffuseColor.rgb = mix(diffuseColor.rgb, earth, smoothstep(.17 - sa, .17 + sa, vField.x));
      diffuseColor.rgb *= vField.w;`}));return r&&(T.material.polygonOffset=!0,T.material.polygonOffsetFactor=-1,T.material.polygonOffsetUnits=-4),T.receiveShadow=!0,T.castShadow=!r,T}var k={uTime:{value:0},uTint:{value:new h("#fff")},uFog:{value:new h("#fff")},uA:{value:new h(b.seaShallow)},uB:{value:new h(b.seaMid)},uC:{value:new h(b.seaDeep)},uFoam:{value:new h("#fffaf0")},uEye:{value:new nt},uLand:{value:I.map(()=>0)},uTide:{value:0}};function qt(){let t=new ft(230,64);t.rotateX(-Math.PI/2);let u=new _({transparent:!0,depthWrite:!1,uniforms:{...k,uNight:G.uNight},vertexShader:"varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",fragmentShader:`
      precision highp float;
      varying vec3 w; uniform float uTime, uNight; uniform vec3 uTint, uFog, uA, uB, uC, uFoam; uniform vec2 uEye; uniform float uLand[3], uTide;
      float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float a = atan(w.z, w.x), r = length(w.xz);
        float coast = ${ct.toFixed(1)} + .9*sin(2.*a+.6) + .7*sin(3.*a-1.1) + .35*sin(5.*a+2.); { float hd = a - ${q.a.toFixed(2)}; hd = atan(sin(hd), cos(hd)) / ${q.w.toFixed(2)}; coast += ${q.out.toFixed(1)} * exp(-hd*hd*hd*hd); }
        float d = r - coast, far = length(w.xz - uEye);
        { float ta = a - ${j.a.toFixed(2)}, tw = 1. - smoothstep(.32, ${j.half.toFixed(2)}, abs(atan(sin(ta), cos(ta)))); d -= uTide * tw * (${j.out.toFixed(1)} * tw + 1.1); }   // 退潮
                              // 離岸多遠
        ${dt.map((l,f)=>`{ vec2 q = w.xz - vec2(${l.x.toFixed(1)}, ${l.z.toFixed(1)}); float b = atan(q.y, q.x); d = min(d, length(q) - (${l.r.toFixed(1)} + .7*sin(2.*b+${f}.) + .4*sin(5.*b))); }`).join(" ")}
        // 擴建的地：跟 layout.js 的 landD 同一個形狀，uLand 從 0 到 1 是長出來
        ${I.map((l,f)=>`if (uLand[${f}] > .001) { vec2 q = w.xz - vec2(${l.x.toFixed(1)}, ${l.z.toFixed(1)}), n0 = vec2(${l.neck.map(p=>p.toFixed(1)).join(", ")}), nd = vec2(${l.x.toFixed(1)}, ${l.z.toFixed(1)}) - n0; float b = atan(q.y, q.x), p = ${l.r.toFixed(1)} + .7*sin(3.*b+1.) + .35*sin(5.*b) - length(q), s = ${l.w.toFixed(1)} - length(w.xz - n0 - nd * clamp(dot(w.xz - n0, nd) / dot(nd, nd), 0., 1.)), hh = clamp(.5 + .5 * (p - s) / 2.6, 0., 1.); d = min(d, (1. - uLand[${f}]) * 17. - (mix(s, p, hh) + 2.6 * hh * (1. - hh))); }`).join(" ")}
        float q = n(w.xz * .16 + uTime * .03) * .6 + n(w.xz * .42 - uTime * .05) * .4;
        vec3 c = mix(uA, uB, smoothstep(-.5, 6.5, d + (q-.5)*2.5));
        c = mix(c, uC, smoothstep(12., 95., d) * .85);
        float patch_ = smoothstep(.56, .62, n(w.xz * vec2(.20,.34) + uTime * .05)) * .10 + smoothstep(.62,.66, n(w.xz*vec2(.45,.8) - uTime*.07)) * .07;
        c = mix(c, uA, patch_ * (1. - smoothstep(60., 150., far)) * smoothstep(3., 9., d));
        // 兩道慢慢推上岸的浪
        float foam = 0.;
        for (int i = 0; i < 2; i++) {
          float ph = fract(uTime * .07 + float(i) * .5);
          float at = mix(2.6, -1.2, ph) + (n(w.xz * .5 + float(i) * 9.) - .5) * .9;
          foam += (1. - smoothstep(0., .34, abs(d - at))) * sin(ph * 3.1416) * .75;
        }
        foam += (1. - smoothstep(.1, .55, abs(d + 1.25 + (q-.5)*.6))) * .55;
        c = mix(c, uFoam, clamp(foam, 0., .85));
        float alpha = mix(.34, .97, smoothstep(-1.6, 5., d));
        alpha = max(alpha, clamp(foam, 0., .9));
        c *= uTint;
        // 晚上靠岸的浪帶一點藍光
        { float bl = smoothstep(.42, .7, n(w.xz * .16 + uTime * .04)) * smoothstep(.6, 1., uNight); c += vec3(.08, .55, .85) * clamp(foam, 0., .85) * bl * .75; }
        c = mix(c, uFog, smoothstep(70., 215., far));
        gl_FragColor = vec4(c, alpha);
        #include <colorspace_fragment>
      }`}),c=new A(t,u);return c.renderOrder=1,c.userData.u=k,c}function Bt(){let t={uTop:{value:new h},uLow:{value:new h},uNight:G.uNight,uReal:{value:0}},u=new _({side:it,depthWrite:!1,uniforms:t,vertexShader:"varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",fragmentShader:`varying vec3 d; uniform vec3 uTop, uLow; uniform float uNight, uReal;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
      void main(){ vec3 q = normalize(d); vec3 c = mix(uLow, uTop, smoothstep(0., .42, q.y));
        vec3 g = floor(q * 90.); vec3 f = fract(q * 90.) - .5;
        c += step(.985, h(g)) * (1. - smoothstep(0., .32, length(f))) * uNight * smoothstep(.04,.2,q.y) * .8 * (1. - uReal);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`}),c=new A(new ht(240,32,16),u);return c.renderOrder=-1,c.userData.u=t,c}export{Ct as a,At as b,$t as c,St as d,qt as e,Bt as f};
