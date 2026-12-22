/* Caminar, correr, girar y saltar: three-procedural-locomotion, de Pablo Mesquida.
MIT License

Copyright (c) 2026 Pablo Mesquida

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Incluye partes de three.js:
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
var LOCO=(()=>{var As=Object.defineProperty;var Yc=Object.getOwnPropertyDescriptor;var Jc=Object.getOwnPropertyNames;var Kc=Object.prototype.hasOwnProperty;var jc=(d,t)=>{for(var e in t)As(d,e,{get:t[e],enumerable:!0})},$c=(d,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Jc(t))!Kc.call(d,i)&&i!==e&&As(d,i,{get:()=>t[i],enumerable:!(n=Yc(t,i))||n.enumerable});return d};var Zc=d=>$c(As({},"__esModule",{value:!0}),d);var Oy={};jc(Oy,{NOMBRES:()=>Xc,crearCuerpo:()=>Dy});var Ko=1;var jo=3,Ii=0,xr=1,Ni=2;var $o=1;var Zo=100;var Qo=204,ta=205;var Ks=0,js=1,$s=2,ci=3,Zs=4,Qs=5,tr=6,er=7,yr=0,ea=1,na=2;var br=1,_r=2,vr=3,Sr=4,Mr=5,wr=6,Ar=7,nr="attached",ia="detached",Tr=300,sa=301,Er=302;var ra=306,ir=1e3,bn=1001,sr=1002,rr=1003;var oa=1006;var aa=1008;var la=1009;var Rr=1015;var Ir=1023;var vn=2300,hi=2301,oi=2302,or=2303,ar=2400,lr=2401,cr=2402;var Nr="",zt="srgb",hr="srgb-linear",ur="linear",ai="srgb";var li=7680;var ca=519;var ha=35044;var _n=2e3,dr=2001;function Qc(d){for(let t=d.length-1;t>=0;--t)if(d[t]>=65535)return!0;return!1}function th(d){return ArrayBuffer.isView(d)&&!(d instanceof DataView)}function pr(d){return document.createElementNS("http://www.w3.org/1999/xhtml",d)}var Ao={},ui=null;function ua(d){let t=d[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=d[1];e&&e.isStackTrace?d[0]+=" "+e.getLocation():d[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return d}function rt(...d){d=ua(d);let t="THREE."+d.shift();if(ui)ui("warn",t,...d);else{let e=d[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...d)}}function st(...d){d=ua(d);let t="THREE."+d.shift();if(ui)ui("error",t,...d);else{let e=d[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...d)}}function Ke(...d){let t=d.join(" ");t in Ao||(Ao[t]=!0,rt(...d))}var eh={[Ks]:js,[$s]:tr,[Zs]:er,[ci]:Qs,[js]:Ks,[tr]:$s,[er]:Zs,[Qs]:ci},fe=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,t);t.target=null}}},vt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var By=Math.PI/180,nh=180/Math.PI;function nn(){let d=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(vt[d&255]+vt[d>>8&255]+vt[d>>16&255]+vt[d>>24&255]+"-"+vt[t&255]+vt[t>>8&255]+"-"+vt[t>>16&15|64]+vt[t>>24&255]+"-"+vt[e&63|128]+vt[e>>8&255]+"-"+vt[e>>16&255]+vt[e>>24&255]+vt[n&255]+vt[n>>8&255]+vt[n>>16&255]+vt[n>>24&255]).toLowerCase()}function Z(d,t,e){return Math.max(t,Math.min(e,d))}function ih(d,t){return(d%t+t)%t}function Ts(d,t,e){return(1-e)*d+e*t}function pn(d,t){switch(t.constructor){case Float32Array:return d;case Uint32Array:return d/4294967295;case Uint16Array:return d/65535;case Uint8Array:case Uint8ClampedArray:return d/255;case Int32Array:return Math.max(d/2147483647,-1);case Int16Array:return Math.max(d/32767,-1);case Int8Array:return Math.max(d/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Et(d,t){switch(t.constructor){case Float32Array:return d;case Uint32Array:return Math.round(d*4294967295);case Uint16Array:return Math.round(d*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(d*255);case Int32Array:return Math.round(d*2147483647);case Int16Array:return Math.round(d*32767);case Int8Array:return Math.round(d*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var dt=class d{static{d.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Z(this.x,t.x,e.x),this.y=Z(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Z(this.x,t,e),this.y=Z(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Z(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Z(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*n-r*i+t.x,this.y=s*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},F=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,r,o){let a=n[i+0],l=n[i+1],c=n[i+2],h=n[i+3],u=s[r+0],p=s[r+1],f=s[r+2],g=s[r+3];if(h!==g||a!==u||l!==p||c!==f){let x=a*u+l*p+c*f+h*g;x<0&&(u=-u,p=-p,f=-f,g=-g,x=-x);let y=1-o;if(x<.9995){let b=Math.acos(x),_=Math.sin(b);y=Math.sin(y*b)/_,o=Math.sin(o*b)/_,a=a*y+u*o,l=l*y+p*o,c=c*y+f*o,h=h*y+g*o}else{a=a*y+u*o,l=l*y+p*o,c=c*y+f*o,h=h*y+g*o;let b=1/Math.sqrt(a*a+l*l+c*c+h*h);a*=b,l*=b,c*=b,h*=b}}t[e]=a,t[e+1]=l,t[e+2]=c,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,i,s,r){let o=n[i],a=n[i+1],l=n[i+2],c=n[i+3],h=s[r],u=s[r+1],p=s[r+2],f=s[r+3];return t[e]=o*f+c*h+a*p-l*u,t[e+1]=a*f+c*u+l*h-o*p,t[e+2]=l*f+c*p+o*u-a*h,t[e+3]=c*f-o*h-a*u-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,r=t._order,o=Math.cos,a=Math.sin,l=o(n/2),c=o(i/2),h=o(s/2),u=a(n/2),p=a(i/2),f=a(s/2);switch(r){case"XYZ":this._x=u*c*h+l*p*f,this._y=l*p*h-u*c*f,this._z=l*c*f+u*p*h,this._w=l*c*h-u*p*f;break;case"YXZ":this._x=u*c*h+l*p*f,this._y=l*p*h-u*c*f,this._z=l*c*f-u*p*h,this._w=l*c*h+u*p*f;break;case"ZXY":this._x=u*c*h-l*p*f,this._y=l*p*h+u*c*f,this._z=l*c*f+u*p*h,this._w=l*c*h-u*p*f;break;case"ZYX":this._x=u*c*h-l*p*f,this._y=l*p*h+u*c*f,this._z=l*c*f-u*p*h,this._w=l*c*h+u*p*f;break;case"YZX":this._x=u*c*h+l*p*f,this._y=l*p*h+u*c*f,this._z=l*c*f-u*p*h,this._w=l*c*h-u*p*f;break;case"XZY":this._x=u*c*h-l*p*f,this._y=l*p*h-u*c*f,this._z=l*c*f+u*p*h,this._w=l*c*h+u*p*f;break;default:rt("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10],u=n+o+h;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(c-a)*p,this._y=(s-l)*p,this._z=(r-i)*p}else if(n>o&&n>h){let p=2*Math.sqrt(1+n-o-h);this._w=(c-a)/p,this._x=.25*p,this._y=(i+r)/p,this._z=(s+l)/p}else if(o>h){let p=2*Math.sqrt(1+o-n-h);this._w=(s-l)/p,this._x=(i+r)/p,this._y=.25*p,this._z=(a+c)/p}else{let p=2*Math.sqrt(1+h-n-o);this._w=(r-i)/p,this._x=(s+l)/p,this._y=(a+c)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Z(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,r=t._w,o=e._x,a=e._y,l=e._z,c=e._w;return this._x=n*c+r*o+i*l-s*a,this._y=i*c+r*a+s*o-n*l,this._z=s*c+r*l+n*a-i*o,this._w=r*c-n*o-i*a-s*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,s=t._z,r=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,s=-s,r=-r,o=-o);let a=1-e;if(o<.9995){let l=Math.acos(o),c=Math.sin(l);a=Math.sin(a*l)/c,e=Math.sin(e*l)/c,this._x=this._x*a+n*e,this._y=this._y*a+i*e,this._z=this._z*a+s*e,this._w=this._w*a+r*e,this._onChangeCallback()}else this._x=this._x*a+n*e,this._y=this._y*a+i*e,this._z=this._z*a+s*e,this._w=this._w*a+r*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},m=class d{static{d.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(To.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(To.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,r=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,r=t.y,o=t.z,a=t.w,l=2*(r*i-o*n),c=2*(o*e-s*i),h=2*(s*n-r*e);return this.x=e+a*l+r*h-o*c,this.y=n+a*c+o*l-s*h,this.z=i+a*h+s*c-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Z(this.x,t.x,e.x),this.y=Z(this.y,t.y,e.y),this.z=Z(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Z(this.x,t,e),this.y=Z(this.y,t,e),this.z=Z(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Z(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,r=e.x,o=e.y,a=e.z;return this.x=i*a-s*o,this.y=s*r-n*a,this.z=n*o-i*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Es.copy(this).projectOnVector(t),this.sub(Es)}reflect(t){return this.sub(Es.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Z(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Es=new m,To=new F,X=class d{static{d.prototype.isMatrix3=!0}constructor(t,e,n,i,s,r,o,a,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,o,a,l)}set(t,e,n,i,s,r,o,a,l){let c=this.elements;return c[0]=t,c[1]=i,c[2]=o,c[3]=e,c[4]=s,c[5]=a,c[6]=n,c[7]=r,c[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],o=n[3],a=n[6],l=n[1],c=n[4],h=n[7],u=n[2],p=n[5],f=n[8],g=i[0],x=i[3],y=i[6],b=i[1],_=i[4],S=i[7],v=i[2],M=i[5],T=i[8];return s[0]=r*g+o*b+a*v,s[3]=r*x+o*_+a*M,s[6]=r*y+o*S+a*T,s[1]=l*g+c*b+h*v,s[4]=l*x+c*_+h*M,s[7]=l*y+c*S+h*T,s[2]=u*g+p*b+f*v,s[5]=u*x+p*_+f*M,s[8]=u*y+p*S+f*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],a=t[6],l=t[7],c=t[8];return e*r*c-e*o*l-n*s*c+n*o*a+i*s*l-i*r*a}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],a=t[6],l=t[7],c=t[8],h=c*r-o*l,u=o*a-c*s,p=l*s-r*a,f=e*h+n*u+i*p;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/f;return t[0]=h*g,t[1]=(i*l-c*n)*g,t[2]=(o*n-i*r)*g,t[3]=u*g,t[4]=(c*e-i*a)*g,t[5]=(i*s-o*e)*g,t[6]=p*g,t[7]=(n*a-l*e)*g,t[8]=(r*e-n*s)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,r,o){let a=Math.cos(s),l=Math.sin(s);return this.set(n*a,n*l,-n*(a*r+l*o)+r+t,-i*l,i*a,-i*(-l*r+a*o)+o+e,0,0,1),this}scale(t,e){return Ke("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Rs.makeScale(t,e)),this}rotate(t){return Ke("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Rs.makeRotation(-t)),this}translate(t,e){return Ke("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Rs.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Rs=new X,Eo=new X().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ro=new X().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function sh(){let d={enabled:!0,workingColorSpace:hr,spaces:{},convert:function(i,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===ai&&(i.r=ie(i.r),i.g=ie(i.g),i.b=ie(i.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===ai&&(i.r=je(i.r),i.g=je(i.g),i.b=je(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Nr?ur:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,r){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return Ke("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),d.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return Ke("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),d.colorSpaceToWorking(i,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return d.define({[hr]:{primaries:t,whitePoint:n,transfer:ur,toXYZ:Eo,fromXYZ:Ro,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:zt},outputColorSpaceConfig:{drawingBufferColorSpace:zt}},[zt]:{primaries:t,whitePoint:n,transfer:ai,toXYZ:Eo,fromXYZ:Ro,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:zt}}}),d}var Bt=sh();function ie(d){return d<.04045?d*.0773993808:Math.pow(d*.9478672986+.0521327014,2.4)}function je(d){return d<.0031308?d*12.92:1.055*Math.pow(d,.41666)-.055}var Be,di=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Be===void 0&&(Be=pr("canvas")),Be.width=t.width,Be.height=t.height;let i=Be.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Be}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=pr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=ie(s[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ie(e[n]/255)*255):e[n]=ie(e[n]);return{data:e,width:t.width,height:t.height}}else return rt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},rh=0,pi=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:rh++}),this.uuid=nn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,o=i.length;r<o;r++)i[r].isDataTexture?s.push(Is(i[r].image)):s.push(Is(i[r]))}else s=Is(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function Is(d){return typeof HTMLImageElement<"u"&&d instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&d instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&d instanceof ImageBitmap?di.getDataURL(d):d.data?{data:Array.from(d.data),width:d.width,height:d.height,type:d.data.constructor.name}:(rt("Texture: Unable to serialize Texture."),{})}var oh=0,Ns=new m,Ee=class d extends fe{constructor(t=d.DEFAULT_IMAGE,e=d.DEFAULT_MAPPING,n=bn,i=bn,s=oa,r=aa,o=Ir,a=la,l=d.DEFAULT_ANISOTROPY,c=Nr){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:oh++}),this.uuid=nn(),this.name="",this.source=new pi(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=a,this.offset=new dt(0,0),this.repeat=new dt(1,1),this.center=new dt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new X,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Ns).x}get height(){return this.source.getSize(Ns).y}get depth(){return this.source.getSize(Ns).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){rt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){rt(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Tr)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ir:t.x=t.x-Math.floor(t.x);break;case bn:t.x=t.x<0?0:1;break;case sr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ir:t.y=t.y-Math.floor(t.y);break;case bn:t.y=t.y<0?0:1;break;case sr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ee.DEFAULT_IMAGE=null;Ee.DEFAULT_MAPPING=Tr;Ee.DEFAULT_ANISOTROPY=1;var Wt=class d{static{d.prototype.isVector4=!0}constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,a=t.elements,l=a[0],c=a[4],h=a[8],u=a[1],p=a[5],f=a[9],g=a[2],x=a[6],y=a[10];if(Math.abs(c-u)<.01&&Math.abs(h-g)<.01&&Math.abs(f-x)<.01){if(Math.abs(c+u)<.1&&Math.abs(h+g)<.1&&Math.abs(f+x)<.1&&Math.abs(l+p+y-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(l+1)/2,S=(p+1)/2,v=(y+1)/2,M=(c+u)/4,T=(h+g)/4,A=(f+x)/4;return _>S&&_>v?_<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(_),i=M/n,s=T/n):S>v?S<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(S),n=M/i,s=A/i):v<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(v),n=T/s,i=A/s),this.set(n,i,s,e),this}let b=Math.sqrt((x-f)*(x-f)+(h-g)*(h-g)+(u-c)*(u-c));return Math.abs(b)<.001&&(b=1),this.x=(x-f)/b,this.y=(h-g)/b,this.z=(u-c)/b,this.w=Math.acos((l+p+y-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Z(this.x,t.x,e.x),this.y=Z(this.y,t.y,e.y),this.z=Z(this.z,t.z,e.z),this.w=Z(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Z(this.x,t,e),this.y=Z(this.y,t,e),this.z=Z(this.z,t,e),this.w=Z(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Z(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var j=class d{static{d.prototype.isMatrix4=!0}constructor(t,e,n,i,s,r,o,a,l,c,h,u,p,f,g,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,o,a,l,c,h,u,p,f,g,x)}set(t,e,n,i,s,r,o,a,l,c,h,u,p,f,g,x){let y=this.elements;return y[0]=t,y[4]=e,y[8]=n,y[12]=i,y[1]=s,y[5]=r,y[9]=o,y[13]=a,y[2]=l,y[6]=c,y[10]=h,y[14]=u,y[3]=p,y[7]=f,y[11]=g,y[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new d().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/ze.setFromMatrixColumn(t,0).length(),s=1/ze.setFromMatrixColumn(t,1).length(),r=1/ze.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,r=Math.cos(n),o=Math.sin(n),a=Math.cos(i),l=Math.sin(i),c=Math.cos(s),h=Math.sin(s);if(t.order==="XYZ"){let u=r*c,p=r*h,f=o*c,g=o*h;e[0]=a*c,e[4]=-a*h,e[8]=l,e[1]=p+f*l,e[5]=u-g*l,e[9]=-o*a,e[2]=g-u*l,e[6]=f+p*l,e[10]=r*a}else if(t.order==="YXZ"){let u=a*c,p=a*h,f=l*c,g=l*h;e[0]=u+g*o,e[4]=f*o-p,e[8]=r*l,e[1]=r*h,e[5]=r*c,e[9]=-o,e[2]=p*o-f,e[6]=g+u*o,e[10]=r*a}else if(t.order==="ZXY"){let u=a*c,p=a*h,f=l*c,g=l*h;e[0]=u-g*o,e[4]=-r*h,e[8]=f+p*o,e[1]=p+f*o,e[5]=r*c,e[9]=g-u*o,e[2]=-r*l,e[6]=o,e[10]=r*a}else if(t.order==="ZYX"){let u=r*c,p=r*h,f=o*c,g=o*h;e[0]=a*c,e[4]=f*l-p,e[8]=u*l+g,e[1]=a*h,e[5]=g*l+u,e[9]=p*l-f,e[2]=-l,e[6]=o*a,e[10]=r*a}else if(t.order==="YZX"){let u=r*a,p=r*l,f=o*a,g=o*l;e[0]=a*c,e[4]=g-u*h,e[8]=f*h+p,e[1]=h,e[5]=r*c,e[9]=-o*c,e[2]=-l*c,e[6]=p*h+f,e[10]=u-g*h}else if(t.order==="XZY"){let u=r*a,p=r*l,f=o*a,g=o*l;e[0]=a*c,e[4]=-h,e[8]=l*c,e[1]=u*h+g,e[5]=r*c,e[9]=p*h-f,e[2]=f*h-p,e[6]=o*c,e[10]=g*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ah,t,lh)}lookAt(t,e,n){let i=this.elements;return Nt.subVectors(t,e),Nt.lengthSq()===0&&(Nt.z=1),Nt.normalize(),ce.crossVectors(n,Nt),ce.lengthSq()===0&&(Math.abs(n.z)===1?Nt.x+=1e-4:Nt.z+=1e-4,Nt.normalize(),ce.crossVectors(n,Nt)),ce.normalize(),Gn.crossVectors(Nt,ce),i[0]=ce.x,i[4]=Gn.x,i[8]=Nt.x,i[1]=ce.y,i[5]=Gn.y,i[9]=Nt.y,i[2]=ce.z,i[6]=Gn.z,i[10]=Nt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],o=n[4],a=n[8],l=n[12],c=n[1],h=n[5],u=n[9],p=n[13],f=n[2],g=n[6],x=n[10],y=n[14],b=n[3],_=n[7],S=n[11],v=n[15],M=i[0],T=i[4],A=i[8],I=i[12],w=i[1],P=i[5],D=i[9],L=i[13],C=i[2],N=i[6],R=i[10],U=i[14],E=i[3],O=i[7],z=i[11],q=i[15];return s[0]=r*M+o*w+a*C+l*E,s[4]=r*T+o*P+a*N+l*O,s[8]=r*A+o*D+a*R+l*z,s[12]=r*I+o*L+a*U+l*q,s[1]=c*M+h*w+u*C+p*E,s[5]=c*T+h*P+u*N+p*O,s[9]=c*A+h*D+u*R+p*z,s[13]=c*I+h*L+u*U+p*q,s[2]=f*M+g*w+x*C+y*E,s[6]=f*T+g*P+x*N+y*O,s[10]=f*A+g*D+x*R+y*z,s[14]=f*I+g*L+x*U+y*q,s[3]=b*M+_*w+S*C+v*E,s[7]=b*T+_*P+S*N+v*O,s[11]=b*A+_*D+S*R+v*z,s[15]=b*I+_*L+S*U+v*q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],r=t[1],o=t[5],a=t[9],l=t[13],c=t[2],h=t[6],u=t[10],p=t[14],f=t[3],g=t[7],x=t[11],y=t[15],b=a*p-l*u,_=o*p-l*h,S=o*u-a*h,v=r*p-l*c,M=r*u-a*c,T=r*h-o*c;return e*(g*b-x*_+y*S)-n*(f*b-x*v+y*M)+i*(f*_-g*v+y*T)-s*(f*S-g*M+x*T)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[1],r=t[5],o=t[9],a=t[2],l=t[6],c=t[10];return e*(r*c-o*l)-n*(s*c-o*a)+i*(s*l-r*a)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],a=t[6],l=t[7],c=t[8],h=t[9],u=t[10],p=t[11],f=t[12],g=t[13],x=t[14],y=t[15],b=e*o-n*r,_=e*a-i*r,S=e*l-s*r,v=n*a-i*o,M=n*l-s*o,T=i*l-s*a,A=c*g-h*f,I=c*x-u*f,w=c*y-p*f,P=h*x-u*g,D=h*y-p*g,L=u*y-p*x,C=b*L-_*D+S*P+v*w-M*I+T*A;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/C;return t[0]=(o*L-a*D+l*P)*N,t[1]=(i*D-n*L-s*P)*N,t[2]=(g*T-x*M+y*v)*N,t[3]=(u*M-h*T-p*v)*N,t[4]=(a*w-r*L-l*I)*N,t[5]=(e*L-i*w+s*I)*N,t[6]=(x*S-f*T-y*_)*N,t[7]=(c*T-u*S+p*_)*N,t[8]=(r*D-o*w+l*A)*N,t[9]=(n*w-e*D-s*A)*N,t[10]=(f*M-g*S+y*b)*N,t[11]=(h*S-c*M-p*b)*N,t[12]=(o*I-r*P-a*A)*N,t[13]=(e*P-n*I+i*A)*N,t[14]=(g*_-f*v-x*b)*N,t[15]=(c*v-h*_+u*b)*N,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,r=t.x,o=t.y,a=t.z,l=s*r,c=s*o;return this.set(l*r+n,l*o-i*a,l*a+i*o,0,l*o+i*a,c*o+n,c*a-i*r,0,l*a-i*o,c*a+i*r,s*a*a+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,r){return this.set(1,n,s,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,r=e._y,o=e._z,a=e._w,l=s+s,c=r+r,h=o+o,u=s*l,p=s*c,f=s*h,g=r*c,x=r*h,y=o*h,b=a*l,_=a*c,S=a*h,v=n.x,M=n.y,T=n.z;return i[0]=(1-(g+y))*v,i[1]=(p+S)*v,i[2]=(f-_)*v,i[3]=0,i[4]=(p-S)*M,i[5]=(1-(u+y))*M,i[6]=(x+b)*M,i[7]=0,i[8]=(f+_)*T,i[9]=(x-b)*T,i[10]=(1-(u+g))*T,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),e.identity(),this;let r=ze.set(i[0],i[1],i[2]).length(),o=ze.set(i[4],i[5],i[6]).length(),a=ze.set(i[8],i[9],i[10]).length();s<0&&(r=-r),kt.copy(this);let l=1/r,c=1/o,h=1/a;return kt.elements[0]*=l,kt.elements[1]*=l,kt.elements[2]*=l,kt.elements[4]*=c,kt.elements[5]*=c,kt.elements[6]*=c,kt.elements[8]*=h,kt.elements[9]*=h,kt.elements[10]*=h,e.setFromRotationMatrix(kt),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,i,s,r,o=_n,a=!1){let l=this.elements,c=2*s/(e-t),h=2*s/(n-i),u=(e+t)/(e-t),p=(n+i)/(n-i),f,g;if(a)f=s/(r-s),g=r*s/(r-s);else if(o===_n)f=-(r+s)/(r-s),g=-2*r*s/(r-s);else if(o===dr)f=-r/(r-s),g=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,s,r,o=_n,a=!1){let l=this.elements,c=2/(e-t),h=2/(n-i),u=-(e+t)/(e-t),p=-(n+i)/(n-i),f,g;if(a)f=1/(r-s),g=r/(r-s);else if(o===_n)f=-2/(r-s),g=-(r+s)/(r-s);else if(o===dr)f=-1/(r-s),g=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=h,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},ze=new m,kt=new j,ah=new m(0,0,0),lh=new m(1,1,1),ce=new m,Gn=new m,Nt=new m,Io=new j,No=new F,me=class d{constructor(t=0,e=0,n=0,i=d.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],r=i[4],o=i[8],a=i[1],l=i[5],c=i[9],h=i[2],u=i[6],p=i[10];switch(e){case"XYZ":this._y=Math.asin(Z(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-c,p),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Z(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(a,l)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(Z(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(a,s));break;case"ZYX":this._y=Math.asin(-Z(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(a,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(Z(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-c,l),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Z(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-c,p),this._y=0);break;default:rt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Io.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Io,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return No.setFromEuler(this),this.setFromQuaternion(No,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};me.DEFAULT_ORDER="XYZ";var $e=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},ch=0,Po=new m,Ve=new F,Zt=new j,Wn=new m,fn=new m,hh=new m,uh=new F,Lo=new m(1,0,0),Co=new m(0,1,0),Fo=new m(0,0,1),Do={type:"added"},dh={type:"removed"},ke={type:"childadded",child:null},Ps={type:"childremoved",child:null},qt=class d extends fe{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ch++}),this.uuid=nn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=d.DEFAULT_UP.clone();let t=new m,e=new me,n=new F,i=new m(1,1,1);function s(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new j},normalMatrix:{value:new X}}),this.matrix=new j,this.matrixWorld=new j,this.matrixAutoUpdate=d.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=d.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new $e,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ve.setFromAxisAngle(t,e),this.quaternion.multiply(Ve),this}rotateOnWorldAxis(t,e){return Ve.setFromAxisAngle(t,e),this.quaternion.premultiply(Ve),this}rotateX(t){return this.rotateOnAxis(Lo,t)}rotateY(t){return this.rotateOnAxis(Co,t)}rotateZ(t){return this.rotateOnAxis(Fo,t)}translateOnAxis(t,e){return Po.copy(t).applyQuaternion(this.quaternion),this.position.add(Po.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Lo,t)}translateY(t){return this.translateOnAxis(Co,t)}translateZ(t){return this.translateOnAxis(Fo,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Zt.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Wn.copy(t):Wn.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),fn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Zt.lookAt(fn,Wn,this.up):Zt.lookAt(Wn,fn,this.up),this.quaternion.setFromRotationMatrix(Zt),i&&(Zt.extractRotation(i.matrixWorld),Ve.setFromRotationMatrix(Zt),this.quaternion.premultiply(Ve.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(st("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Do),ke.child=t,this.dispatchEvent(ke),ke.child=null):st("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(dh),Ps.child=t,this.dispatchEvent(Ps),Ps.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Zt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Zt.multiply(t.parent.matrixWorld)),t.applyMatrix4(Zt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Do),ke.child=t,this.dispatchEvent(ke),ke.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fn,t,hh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fn,uh,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*n-s[8]*i,s[13]+=n-s[1]*e-s[5]*n-s[9]*i,s[14]+=i-s[2]*e-s[6]*n-s[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(o,a){return o[a.uuid]===void 0&&(o[a.uuid]=a.toJSON(t)),a.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let a=o.shapes;if(Array.isArray(a))for(let l=0,c=a.length;l<c;l++){let h=a[l];s(t.shapes,h)}else s(t.shapes,a)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let a=0,l=this.material.length;a<l;a++)o.push(s(t.materials,this.material[a]));i.material=o}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let a=this.animations[o];i.animations.push(s(t.animations,a))}}if(e){let o=r(t.geometries),a=r(t.materials),l=r(t.textures),c=r(t.images),h=r(t.shapes),u=r(t.skeletons),p=r(t.animations),f=r(t.nodes);o.length>0&&(n.geometries=o),a.length>0&&(n.materials=a),l.length>0&&(n.textures=l),c.length>0&&(n.images=c),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),f.length>0&&(n.nodes=f)}return n.object=i,n;function r(o){let a=[];for(let l in o){let c=o[l];delete c.metadata,a.push(c)}return a}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};qt.DEFAULT_UP=new m(0,1,0);qt.DEFAULT_MATRIX_AUTO_UPDATE=!0;qt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var da={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},he={h:0,s:0,l:0},qn={h:0,s:0,l:0};function Ls(d,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?d+(t-d)*6*e:e<1/2?t:e<2/3?d+(t-d)*6*(2/3-e):d}var ct=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=zt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Bt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=Bt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Bt.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=Bt.workingColorSpace){if(t=ih(t,1),e=Z(e,0,1),n=Z(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,r=2*n-s;this.r=Ls(r,s,t+1/3),this.g=Ls(r,s,t),this.b=Ls(r,s,t-1/3)}return Bt.colorSpaceToWorking(this,i),this}setStyle(t,e=zt){function n(s){s!==void 0&&parseFloat(s)<1&&rt("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:rt("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(s,16),e);rt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=zt){let n=da[t.toLowerCase()];return n!==void 0?this.setHex(n,e):rt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ie(t.r),this.g=ie(t.g),this.b=ie(t.b),this}copyLinearToSRGB(t){return this.r=je(t.r),this.g=je(t.g),this.b=je(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=zt){return Bt.workingToColorSpace(St.copy(this),t),Math.round(Z(St.r*255,0,255))*65536+Math.round(Z(St.g*255,0,255))*256+Math.round(Z(St.b*255,0,255))}getHexString(t=zt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Bt.workingColorSpace){Bt.workingToColorSpace(St.copy(this),e);let n=St.r,i=St.g,s=St.b,r=Math.max(n,i,s),o=Math.min(n,i,s),a,l,c=(o+r)/2;if(o===r)a=0,l=0;else{let h=r-o;switch(l=c<=.5?h/(r+o):h/(2-r-o),r){case n:a=(i-s)/h+(i<s?6:0);break;case i:a=(s-n)/h+2;break;case s:a=(n-i)/h+4;break}a/=6}return t.h=a,t.s=l,t.l=c,t}getRGB(t,e=Bt.workingColorSpace){return Bt.workingToColorSpace(St.copy(this),e),t.r=St.r,t.g=St.g,t.b=St.b,t}getStyle(t=zt){Bt.workingToColorSpace(St.copy(this),t);let e=St.r,n=St.g,i=St.b;return t!==zt?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(he),this.setHSL(he.h+t,he.s+e,he.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(he),t.getHSL(qn);let n=Ts(he.h,qn.h,e),i=Ts(he.s,qn.s,e),s=Ts(he.l,qn.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},St=new ct;ct.NAMES=da;var Ht=new m,Qt=new m,Cs=new m,te=new m,He=new m,Ge=new m,Oo=new m,Fs=new m,Ds=new m,Os=new m,Us=new Wt,Bs=new Wt,zs=new Wt,pe=class d{constructor(t=new m,e=new m,n=new m){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Ht.subVectors(t,e),i.cross(Ht);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){Ht.subVectors(i,e),Qt.subVectors(n,e),Cs.subVectors(t,e);let r=Ht.dot(Ht),o=Ht.dot(Qt),a=Ht.dot(Cs),l=Qt.dot(Qt),c=Qt.dot(Cs),h=r*l-o*o;if(h===0)return s.set(0,0,0),null;let u=1/h,p=(l*a-o*c)*u,f=(r*c-o*a)*u;return s.set(1-p-f,f,p)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,te)===null?!1:te.x>=0&&te.y>=0&&te.x+te.y<=1}static getInterpolation(t,e,n,i,s,r,o,a){return this.getBarycoord(t,e,n,i,te)===null?(a.x=0,a.y=0,"z"in a&&(a.z=0),"w"in a&&(a.w=0),null):(a.setScalar(0),a.addScaledVector(s,te.x),a.addScaledVector(r,te.y),a.addScaledVector(o,te.z),a)}static getInterpolatedAttribute(t,e,n,i,s,r){return Us.setScalar(0),Bs.setScalar(0),zs.setScalar(0),Us.fromBufferAttribute(t,e),Bs.fromBufferAttribute(t,n),zs.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(Us,s.x),r.addScaledVector(Bs,s.y),r.addScaledVector(zs,s.z),r}static isFrontFacing(t,e,n,i){return Ht.subVectors(n,e),Qt.subVectors(t,e),Ht.cross(Qt).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ht.subVectors(this.c,this.b),Qt.subVectors(this.a,this.b),Ht.cross(Qt).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return d.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return d.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return d.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return d.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return d.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,s=this.c,r,o;He.subVectors(i,n),Ge.subVectors(s,n),Fs.subVectors(t,n);let a=He.dot(Fs),l=Ge.dot(Fs);if(a<=0&&l<=0)return e.copy(n);Ds.subVectors(t,i);let c=He.dot(Ds),h=Ge.dot(Ds);if(c>=0&&h<=c)return e.copy(i);let u=a*h-c*l;if(u<=0&&a>=0&&c<=0)return r=a/(a-c),e.copy(n).addScaledVector(He,r);Os.subVectors(t,s);let p=He.dot(Os),f=Ge.dot(Os);if(f>=0&&p<=f)return e.copy(s);let g=p*l-a*f;if(g<=0&&l>=0&&f<=0)return o=l/(l-f),e.copy(n).addScaledVector(Ge,o);let x=c*f-p*h;if(x<=0&&h-c>=0&&p-f>=0)return Oo.subVectors(s,i),o=(h-c)/(h-c+(p-f)),e.copy(i).addScaledVector(Oo,o);let y=1/(x+g+u);return r=g*y,o=u*y,e.copy(n).addScaledVector(He,r).addScaledVector(Ge,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},re=class{constructor(t=new m(1/0,1/0,1/0),e=new m(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Gt.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Gt.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Gt.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,Gt):Gt.fromBufferAttribute(s,r),Gt.applyMatrix4(t.matrixWorld),this.expandByPoint(Gt);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Xn.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Xn.copy(n.boundingBox)),Xn.applyMatrix4(t.matrixWorld),this.union(Xn)}let i=t.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Gt),Gt.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(mn),Yn.subVectors(this.max,mn),We.subVectors(t.a,mn),qe.subVectors(t.b,mn),Xe.subVectors(t.c,mn),ue.subVectors(qe,We),de.subVectors(Xe,qe),we.subVectors(We,Xe);let e=[0,-ue.z,ue.y,0,-de.z,de.y,0,-we.z,we.y,ue.z,0,-ue.x,de.z,0,-de.x,we.z,0,-we.x,-ue.y,ue.x,0,-de.y,de.x,0,-we.y,we.x,0];return!Vs(e,We,qe,Xe,Yn)||(e=[1,0,0,0,1,0,0,0,1],!Vs(e,We,qe,Xe,Yn))?!1:(Jn.crossVectors(ue,de),e=[Jn.x,Jn.y,Jn.z],Vs(e,We,qe,Xe,Yn))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Gt).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Gt).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ee[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ee[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ee[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ee[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ee[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ee[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ee[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ee[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ee),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ee=[new m,new m,new m,new m,new m,new m,new m,new m],Gt=new m,Xn=new re,We=new m,qe=new m,Xe=new m,ue=new m,de=new m,we=new m,mn=new m,Yn=new m,Jn=new m,Ae=new m;function Vs(d,t,e,n,i){for(let s=0,r=d.length-3;s<=r;s+=3){Ae.fromArray(d,s);let o=i.x*Math.abs(Ae.x)+i.y*Math.abs(Ae.y)+i.z*Math.abs(Ae.z),a=t.dot(Ae),l=e.dot(Ae),c=n.dot(Ae);if(Math.max(-Math.max(a,l,c),Math.min(a,l,c))>o)return!1}return!0}var ht=new m,Kn=new dt,ph=0,se=class extends fe{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ph++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ha,this.updateRanges=[],this.gpuType=Rr,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Kn.fromBufferAttribute(this,e),Kn.applyMatrix3(t),this.setXY(e,Kn.x,Kn.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ht.fromBufferAttribute(this,e),ht.applyMatrix3(t),this.setXYZ(e,ht.x,ht.y,ht.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ht.fromBufferAttribute(this,e),ht.applyMatrix4(t),this.setXYZ(e,ht.x,ht.y,ht.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ht.fromBufferAttribute(this,e),ht.applyNormalMatrix(t),this.setXYZ(e,ht.x,ht.y,ht.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ht.fromBufferAttribute(this,e),ht.transformDirection(t),this.setXYZ(e,ht.x,ht.y,ht.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=pn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Et(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=pn(e,this.array)),e}setX(t,e){return this.normalized&&(e=Et(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=pn(e,this.array)),e}setY(t,e){return this.normalized&&(e=Et(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=pn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Et(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=pn(e,this.array)),e}setW(t,e){return this.normalized&&(e=Et(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Et(e,this.array),n=Et(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Et(e,this.array),n=Et(n,this.array),i=Et(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=Et(e,this.array),n=Et(n,this.array),i=Et(i,this.array),s=Et(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var Ze=class extends se{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var fi=class extends se{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Re=class extends se{constructor(t,e,n){super(new Float32Array(t),e,n)}},fh=new re,gn=new m,ks=new m,Ie=class{constructor(t=new m,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):fh.setFromPoints(t).getCenter(n);let i=0;for(let s=0,r=t.length;s<r;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;gn.subVectors(t,this.center);let e=gn.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(gn,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ks.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(gn.copy(t.center).add(ks)),this.expandByPoint(gn.copy(t.center).sub(ks))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},mh=0,Ut=new j,Hs=new qt,Ye=new m,Pt=new re,xn=new re,xt=new m,Qe=class d extends fe{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:mh++}),this.uuid=nn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Qc(t)?fi:Ze)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new X().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ut.makeRotationFromQuaternion(t),this.applyMatrix4(Ut),this}rotateX(t){return Ut.makeRotationX(t),this.applyMatrix4(Ut),this}rotateY(t){return Ut.makeRotationY(t),this.applyMatrix4(Ut),this}rotateZ(t){return Ut.makeRotationZ(t),this.applyMatrix4(Ut),this}translate(t,e,n){return Ut.makeTranslation(t,e,n),this.applyMatrix4(Ut),this}scale(t,e,n){return Ut.makeScale(t,e,n),this.applyMatrix4(Ut),this}lookAt(t){return Hs.lookAt(t),Hs.updateMatrix(),this.applyMatrix4(Hs.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ye).negate(),this.translate(Ye.x,Ye.y,Ye.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,s=t.length;i<s;i++){let r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Re(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&rt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new re);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){st("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new m(-1/0,-1/0,-1/0),new m(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let s=e[n];Pt.setFromBufferAttribute(s),this.morphTargetsRelative?(xt.addVectors(this.boundingBox.min,Pt.min),this.boundingBox.expandByPoint(xt),xt.addVectors(this.boundingBox.max,Pt.max),this.boundingBox.expandByPoint(xt)):(this.boundingBox.expandByPoint(Pt.min),this.boundingBox.expandByPoint(Pt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&st('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ie);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){st("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new m,1/0);return}if(t){let n=this.boundingSphere.center;if(Pt.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){let o=e[s];xn.setFromBufferAttribute(o),this.morphTargetsRelative?(xt.addVectors(Pt.min,xn.min),Pt.expandByPoint(xt),xt.addVectors(Pt.max,xn.max),Pt.expandByPoint(xt)):(Pt.expandByPoint(xn.min),Pt.expandByPoint(xn.max))}Pt.getCenter(n);let i=0;for(let s=0,r=t.count;s<r;s++)xt.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(xt));if(e)for(let s=0,r=e.length;s<r;s++){let o=e[s],a=this.morphTargetsRelative;for(let l=0,c=o.count;l<c;l++)xt.fromBufferAttribute(o,l),a&&(Ye.fromBufferAttribute(t,l),xt.add(Ye)),i=Math.max(i,n.distanceToSquared(xt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&st('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){st("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,s=e.uv,r=this.getAttribute("tangent");(r===void 0||r.count!==n.count)&&(r=new se(new Float32Array(4*n.count),4),this.setAttribute("tangent",r));let o=[],a=[];for(let A=0;A<n.count;A++)o[A]=new m,a[A]=new m;let l=new m,c=new m,h=new m,u=new dt,p=new dt,f=new dt,g=new m,x=new m;function y(A,I,w){l.fromBufferAttribute(n,A),c.fromBufferAttribute(n,I),h.fromBufferAttribute(n,w),u.fromBufferAttribute(s,A),p.fromBufferAttribute(s,I),f.fromBufferAttribute(s,w),c.sub(l),h.sub(l),p.sub(u),f.sub(u);let P=1/(p.x*f.y-f.x*p.y);isFinite(P)&&(g.copy(c).multiplyScalar(f.y).addScaledVector(h,-p.y).multiplyScalar(P),x.copy(h).multiplyScalar(p.x).addScaledVector(c,-f.x).multiplyScalar(P),o[A].add(g),o[I].add(g),o[w].add(g),a[A].add(x),a[I].add(x),a[w].add(x))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let A=0,I=b.length;A<I;++A){let w=b[A],P=w.start,D=w.count;for(let L=P,C=P+D;L<C;L+=3)y(t.getX(L+0),t.getX(L+1),t.getX(L+2))}let _=new m,S=new m,v=new m,M=new m;function T(A){v.fromBufferAttribute(i,A),M.copy(v);let I=o[A];_.copy(I),_.sub(v.multiplyScalar(v.dot(I))).normalize(),S.crossVectors(M,I);let P=S.dot(a[A])<0?-1:1;r.setXYZW(A,_.x,_.y,_.z,P)}for(let A=0,I=b.length;A<I;++A){let w=b[A],P=w.start,D=w.count;for(let L=P,C=P+D;L<C;L+=3)T(t.getX(L+0)),T(t.getX(L+1)),T(t.getX(L+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new se(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let i=new m,s=new m,r=new m,o=new m,a=new m,l=new m,c=new m,h=new m;if(t)for(let u=0,p=t.count;u<p;u+=3){let f=t.getX(u+0),g=t.getX(u+1),x=t.getX(u+2);i.fromBufferAttribute(e,f),s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),c.subVectors(r,s),h.subVectors(i,s),c.cross(h),o.fromBufferAttribute(n,f),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),o.add(c),a.add(c),l.add(c),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z)}else for(let u=0,p=e.count;u<p;u+=3)i.fromBufferAttribute(e,u+0),s.fromBufferAttribute(e,u+1),r.fromBufferAttribute(e,u+2),c.subVectors(r,s),h.subVectors(i,s),c.cross(h),n.setXYZ(u+0,c.x,c.y,c.z),n.setXYZ(u+1,c.x,c.y,c.z),n.setXYZ(u+2,c.x,c.y,c.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)xt.fromBufferAttribute(t,e),xt.normalize(),t.setXYZ(e,xt.x,xt.y,xt.z)}toNonIndexed(){function t(o,a){let l=o.array,c=o.itemSize,h=o.normalized,u=new l.constructor(a.length*c),p=0,f=0;for(let g=0,x=a.length;g<x;g++){o.isInterleavedBufferAttribute?p=a[g]*o.data.stride+o.offset:p=a[g]*c;for(let y=0;y<c;y++)u[f++]=l[p++]}return new se(u,c,h)}if(this.index===null)return rt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new d,n=this.index.array,i=this.attributes;for(let o in i){let a=i[o],l=t(a,n);e.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let a=[],l=s[o];for(let c=0,h=l.length;c<h;c++){let u=l[c],p=t(u,n);a.push(p)}e.morphAttributes[o]=a}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,a=r.length;o<a;o++){let l=r[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let a=this.parameters;for(let l in a)a[l]!==void 0&&(t[l]=a[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let a in n){let l=n[a];t.data.attributes[a]=l.toJSON(t.data)}let i={},s=!1;for(let a in this.morphAttributes){let l=this.morphAttributes[a],c=[];for(let h=0,u=l.length;h<u;h++){let p=l[h];c.push(p.toJSON(t.data))}c.length>0&&(i[a]=c,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let l in i){let c=i[l];this.setAttribute(l,c.clone(e))}let s=t.morphAttributes;for(let l in s){let c=[],h=s[l];for(let u=0,p=h.length;u<p;u++)c.push(h[u].clone(e));this.morphAttributes[l]=c}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let l=0,c=r.length;l<c;l++){let h=r[l];this.addGroup(h.start,h.count,h.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let a=t.boundingSphere;return a!==null&&(this.boundingSphere=a.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Gs=new m,gh=new m,xh=new X,mi=class{constructor(t=new m(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Gs.subVectors(n,e).cross(gh.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Gs),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return n===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||xh.getNormalMatrix(t),i=this.coplanarPoint(Gs).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},yh=0,gi=class extends fe{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:yh++}),this.uuid=nn(),this.name="",this.type="Material",this.blending=$o,this.side=Ii,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Qo,this.blendDst=ta,this.blendEquation=Zo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ct(0,0,0),this.blendAlpha=0,this.depthFunc=ci,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ca,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=li,this.stencilZFail=li,this.stencilZPass=li,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){rt(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){rt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let r=[];for(let o in s){let a=s[o];delete a.metadata,r.push(a)}return r}if(e){let s=i(t.textures),r=i(t.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ct().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new mi().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new dt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new dt().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var ne=new m,Ws=new m,jn=new m,$n=new m,tn=class{constructor(t=new m,e=new m(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ne)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ne.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ne.copy(this.origin).addScaledVector(this.direction,e),ne.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Ws.copy(t).add(e).multiplyScalar(.5),jn.copy(e).sub(t).normalize(),$n.copy(this.origin).sub(Ws);let s=t.distanceTo(e)*.5,r=-this.direction.dot(jn),o=$n.dot(this.direction),a=-$n.dot(jn),l=$n.lengthSq(),c=Math.abs(1-r*r),h,u,p,f;if(c>0)if(h=r*a-o,u=r*o-a,f=s*c,h>=0)if(u>=-f)if(u<=f){let g=1/c;h*=g,u*=g,p=h*(h+r*u+2*o)+u*(r*h+u+2*a)+l}else u=s,h=Math.max(0,-(r*u+o)),p=-h*h+u*(u+2*a)+l;else u=-s,h=Math.max(0,-(r*u+o)),p=-h*h+u*(u+2*a)+l;else u<=-f?(h=Math.max(0,-(-r*s+o)),u=h>0?-s:Math.min(Math.max(-s,-a),s),p=-h*h+u*(u+2*a)+l):u<=f?(h=0,u=Math.min(Math.max(-s,-a),s),p=u*(u+2*a)+l):(h=Math.max(0,-(r*s+o)),u=h>0?s:Math.min(Math.max(-s,-a),s),p=-h*h+u*(u+2*a)+l);else u=r>0?-s:s,h=Math.max(0,-(r*u+o)),p=-h*h+u*(u+2*a)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(Ws).addScaledVector(jn,u),p}intersectSphere(t,e){if(t.radius<0)return null;ne.subVectors(t.center,this.origin);let n=ne.dot(this.direction),i=ne.dot(ne)-n*n,s=t.radius*t.radius;if(i>s)return null;let r=Math.sqrt(s-i),o=n-r,a=n+r;return a<0?null:o<0?this.at(a,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,r,o,a,l=1/this.direction.x,c=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,i=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,i=(t.min.x-u.x)*l),c>=0?(s=(t.min.y-u.y)*c,r=(t.max.y-u.y)*c):(s=(t.max.y-u.y)*c,r=(t.min.y-u.y)*c),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),h>=0?(o=(t.min.z-u.z)*h,a=(t.max.z-u.z)*h):(o=(t.max.z-u.z)*h,a=(t.min.z-u.z)*h),n>a||o>i)||((o>n||n!==n)&&(n=o),(a<i||i!==i)&&(i=a),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,ne)!==null}intersectTriangle(t,e,n,i,s){let r=this.origin,o=this.direction,a=o.x,l=o.y,c=o.z,h=t.x-r.x,u=t.y-r.y,p=t.z-r.z,f=e.x-r.x,g=e.y-r.y,x=e.z-r.z,y=n.x-r.x,b=n.y-r.y,_=n.z-r.z,S=Math.abs(a),v=Math.abs(l),M=Math.abs(c),T,A,I,w,P,D,L,C,N,R,U,E;if(S>=v&&S>=M?(I=a,D=h,N=f,E=y,a>=0?(T=l,A=c,w=u,P=p,L=g,C=x,R=b,U=_):(T=c,A=l,w=p,P=u,L=x,C=g,R=_,U=b)):v>=M?(I=l,D=u,N=g,E=b,l>=0?(T=c,A=a,w=p,P=h,L=x,C=f,R=_,U=y):(T=a,A=c,w=h,P=p,L=f,C=x,R=y,U=_)):(I=c,D=p,N=x,E=_,c>=0?(T=a,A=l,w=h,P=u,L=f,C=g,R=y,U=b):(T=l,A=a,w=u,P=h,L=g,C=f,R=b,U=y)),I===0)return null;let O=T/I,z=A/I,q=1/I,it=w-O*D,H=P-z*D,k=L-O*N,V=C-z*N,Q=R-O*E,W=U-z*E,B=Q*V-W*k,J=it*W-H*Q,et=k*H-V*it;if(i){if(B<0||J<0||et<0)return null}else if((B<0||J<0||et<0)&&(B>0||J>0||et>0))return null;let lt=B+J+et;if(lt===0)return null;let gt=q*(B*D+J*N+et*E);return(lt>0?gt<0:gt>0)?null:this.at(gt/lt,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},xi=class extends gi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new me,this.combine=yr,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Uo=new j,Te=new tn,Zn=new Ie,Bo=new m,Qn=new m,ti=new m,ei=new m,qs=new m,ni=new m,zo=new m,ii=new m,en=class extends qt{constructor(t=new Qe,e=new xi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(s&&o){ni.set(0,0,0);for(let a=0,l=s.length;a<l;a++){let c=o[a],h=s[a];c!==0&&(qs.fromBufferAttribute(h,t),r?ni.addScaledVector(qs,c):ni.addScaledVector(qs.sub(e),c))}e.add(ni)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Zn.copy(n.boundingSphere),Zn.applyMatrix4(s),Te.copy(t.ray).recast(t.near),!(Zn.containsPoint(Te.origin)===!1&&(Te.intersectSphere(Zn,Bo)===null||Te.origin.distanceToSquared(Bo)>(t.far-t.near)**2))&&(Uo.copy(s).invert(),Te.copy(t.ray).applyMatrix4(Uo),!(n.boundingBox!==null&&Te.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Te)))}_computeIntersections(t,e,n){let i,s=this.geometry,r=this.material,o=s.index,a=s.attributes.position,l=s.attributes.uv,c=s.attributes.uv1,h=s.attributes.normal,u=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(r))for(let f=0,g=u.length;f<g;f++){let x=u[f],y=r[x.materialIndex],b=Math.max(x.start,p.start),_=Math.min(o.count,Math.min(x.start+x.count,p.start+p.count));for(let S=b,v=_;S<v;S+=3){let M=o.getX(S),T=o.getX(S+1),A=o.getX(S+2);i=si(this,y,t,n,l,c,h,M,T,A),i&&(i.faceIndex=Math.floor(S/3),i.face.materialIndex=x.materialIndex,e.push(i))}}else{let f=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);for(let x=f,y=g;x<y;x+=3){let b=o.getX(x),_=o.getX(x+1),S=o.getX(x+2);i=si(this,r,t,n,l,c,h,b,_,S),i&&(i.faceIndex=Math.floor(x/3),e.push(i))}}else if(a!==void 0)if(Array.isArray(r))for(let f=0,g=u.length;f<g;f++){let x=u[f],y=r[x.materialIndex],b=Math.max(x.start,p.start),_=Math.min(a.count,Math.min(x.start+x.count,p.start+p.count));for(let S=b,v=_;S<v;S+=3){let M=S,T=S+1,A=S+2;i=si(this,y,t,n,l,c,h,M,T,A),i&&(i.faceIndex=Math.floor(S/3),i.face.materialIndex=x.materialIndex,e.push(i))}}else{let f=Math.max(0,p.start),g=Math.min(a.count,p.start+p.count);for(let x=f,y=g;x<y;x+=3){let b=x,_=x+1,S=x+2;i=si(this,r,t,n,l,c,h,b,_,S),i&&(i.faceIndex=Math.floor(x/3),e.push(i))}}}};function bh(d,t,e,n,i,s,r,o){let a;if(t.side===xr?a=n.intersectTriangle(r,s,i,!0,o):a=n.intersectTriangle(i,s,r,t.side===Ii,o),a===null)return null;ii.copy(o),ii.applyMatrix4(d.matrixWorld);let l=e.ray.origin.distanceTo(ii);return l<e.near||l>e.far?null:{distance:l,point:ii.clone(),object:d}}function si(d,t,e,n,i,s,r,o,a,l){d.getVertexPosition(o,Qn),d.getVertexPosition(a,ti),d.getVertexPosition(l,ei);let c=bh(d,t,e,n,Qn,ti,ei,zo);if(c){let h=new m;pe.getBarycoord(zo,Qn,ti,ei,h),i&&(c.uv=pe.getInterpolatedAttribute(i,o,a,l,h,new dt)),s&&(c.uv1=pe.getInterpolatedAttribute(s,o,a,l,h,new dt)),r&&(c.normal=pe.getInterpolatedAttribute(r,o,a,l,h,new m),c.normal.dot(n.direction)>0&&c.normal.multiplyScalar(-1));let u={a:o,b:a,c:l,normal:new m,materialIndex:0};pe.getNormal(Qn,ti,ei,u.normal),c.face=u,c.barycoord=h}return c}var yn=new Wt,Vo=new Wt,ko=new Wt,_h=new Wt,Ho=new j,ri=new m,Xs=new Ie,Go=new j,Ys=new tn,oe=class extends en{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=nr,this.bindMatrix=new j,this.bindMatrixInverse=new j,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new re),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,ri),this.boundingBox.expandByPoint(ri)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Ie),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,ri),this.boundingSphere.expandByPoint(ri)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xs.copy(this.boundingSphere),Xs.applyMatrix4(i),t.ray.intersectsSphere(Xs)!==!1&&(Go.copy(i).invert(),Ys.copy(t.ray).applyMatrix4(Go),!(this.boundingBox!==null&&Ys.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Ys)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new Wt,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===nr?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===ia?this.bindMatrixInverse.copy(this.bindMatrix).invert():rt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;Vo.fromBufferAttribute(i.attributes.skinIndex,t),ko.fromBufferAttribute(i.attributes.skinWeight,t),e.isVector4?(yn.copy(e),e.set(0,0,0,0)):(yn.set(...e,1),e.set(0,0,0)),yn.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){let r=ko.getComponent(s);if(r!==0){let o=Vo.getComponent(s);Ho.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(_h.copy(yn).applyMatrix4(Ho),r)}}return e.isVector4&&(e.w=yn.w),e.applyMatrix4(this.bindMatrixInverse)}},ge=class extends qt{constructor(){super(),this.isBone=!0,this.type="Bone"}},yi=class extends Ee{constructor(t=null,e=1,n=1,i,s,r,o,a,l=rr,c=rr,h,u){super(null,r,o,a,l,c,i,s,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Wo=new j,vh=new j,Sn=class d{constructor(t=[],e=[]){this.uuid=nn(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){rt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new j)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new j;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=t.length;s<r;s++){let o=t[s]?t[s].matrixWorld:vh;Wo.multiplyMatrices(o,e[s]),Wo.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new d(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new yi(e,t,t,Ir,Rr);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let s=t.bones[n],r=e[s];r===void 0&&(rt("Skeleton: No bone found with UUID:",s),r=new ge),this.bones.push(r),this.boneInverses.push(new j().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,s=e.length;i<s;i++){let r=e[i];t.bones.push(r.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}};function pa(d){let t={};for(let e in d){t[e]={};for(let n in d[e]){let i=d[e][n];if(qo(i))i.isRenderTargetTexture?(rt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(qo(i[0])){let s=[];for(let r=0,o=i.length;r<o;r++)s[r]=i[r].clone();t[e][n]=s}else t[e][n]=i.slice();else t[e][n]=i}}return t}function wt(d){let t={};for(let e=0;e<d.length;e++){let n=pa(d[e]);for(let i in n)t[i]=n[i]}return t}function qo(d){return d&&(d.isColor||d.isMatrix3||d.isMatrix4||d.isVector2||d.isVector3||d.isVector4||d.isTexture||d.isQuaternion)}function Je(d,t){return!d||d.constructor===t?d:typeof t.BYTES_PER_ELEMENT=="number"?new t(d):Array.prototype.slice.call(d)}function Js(d){return d!==void 0&&d.inTangents!==void 0&&d.outTangents!==void 0}var xe=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];n:{t:{let r;e:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=e[++n],t<i)break t}r=e.length;break e}if(!(t>=s)){let o=e[1];t<o&&(n=2,s=o);for(let a=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(i=s,s=e[--n-1],t>=s)break t}r=n,n=0;break e}break n}for(;n<r;){let o=n+r>>>1;t<e[o]?r=o:n=o+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let r=0;r!==i;++r)e[r]=n[s+r];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},bi=class extends xe{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ar,endingEnd:ar}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,r=t+1,o=i[s],a=i[r];if(o===void 0)switch(this.getSettings_().endingStart){case lr:s=t,o=2*e-n;break;case cr:s=i.length-2,o=e+i[s]-i[s+1];break;default:s=t,o=n}if(a===void 0)switch(this.getSettings_().endingEnd){case lr:r=t,a=2*n-e;break;case cr:r=1,a=n+i[1]-i[0];break;default:r=t-1,a=e}let l=(n-e)*.5,c=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(a-n),this._offsetPrev=s*c,this._offsetNext=r*c}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=t*o,l=a-o,c=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,p=this._weightNext,f=(n-e)/(i-e),g=f*f,x=g*f,y=-u*x+2*u*g-u*f,b=(1+u)*x+(-1.5-2*u)*g+(-.5+u)*f+1,_=(-1-p)*x+(1.5+p)*g+.5*f,S=p*x-p*g;for(let v=0;v!==o;++v)s[v]=y*r[c+v]+b*r[l+v]+_*r[a+v]+S*r[h+v];return s}},_i=class extends xe{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=t*o,l=a-o,c=(n-e)/(i-e),h=1-c;for(let u=0;u!==o;++u)s[u]=r[l+u]*h+r[a+u]*c;return s}},vi=class extends xe{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Si=class extends xe{interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=t*o,l=a-o,c=this.inTangents,h=this.outTangents;if(!c||!h){let f=(n-e)/(i-e),g=1-f;for(let x=0;x!==o;++x)s[x]=r[l+x]*g+r[a+x]*f;return s}let u=o*2,p=t-1;for(let f=0;f!==o;++f){let g=r[l+f],x=r[a+f],y=p*u+f*2,b=h[y],_=h[y+1],S=t*u+f*2,v=c[S],M=c[S+1],T=Mh(n,e,b,v,i);s[f]=fa(T,g,_,M,x)}return s}};function fa(d,t,e,n,i){let s=1-d;return s*s*s*t+3*s*s*d*e+3*s*d*d*n+d*d*d*i}function Sh(d,t,e,n,i){let s=1-d;return 3*s*s*(e-t)+6*s*d*(n-e)+3*d*d*(i-n)}function Mh(d,t,e,n,i){let s=(d-t)/(i-t);for(let r=0;r<8;r++){let o=fa(s,t,e,n,i)-d;if(Math.abs(o)<1e-10)break;let a=Sh(s,t,e,n,i);if(Math.abs(a)<1e-10)break;s=Math.max(0,Math.min(1,s-o/a))}return s}var Lt=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Je(e,this.TimeBufferType),this.values=Je(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Je(t.times,Array),values:Je(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),Js(t.settings)&&(n.settings={inTangents:Je(t.settings.inTangents,Array),outTangents:Je(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new vi(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new _i(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new bi(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Si(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case vn:e=this.InterpolantFactoryMethodDiscrete;break;case hi:e=this.InterpolantFactoryMethodLinear;break;case oi:e=this.InterpolantFactoryMethodSmooth;break;case or:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return rt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return vn;case this.InterpolantFactoryMethodLinear:return hi;case this.InterpolantFactoryMethodSmooth:return oi;case this.InterpolantFactoryMethodBezier:return or}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;Js(this.settings)&&(Xo(this.settings.inTangents,t),Xo(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,s=0,r=i-1;for(;s!==i&&n[s]<t;)++s;for(;r!==-1&&n[r]>e;)--r;if(++r,s!==0||r!==i){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(st("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(st("KeyframeTrack: Track is empty.",this),t=!1);let r=null;for(let o=0;o!==s;o++){let a=n[o];if(typeof a=="number"&&isNaN(a)){st("KeyframeTrack: Time is not a valid number.",this,o,a),t=!1;break}if(r!==null&&r>a){st("KeyframeTrack: Out of order keys.",this,o,a,r),t=!1;break}r=a}if(i!==void 0&&th(i))for(let o=0,a=i.length;o!==a;++o){let l=i[o];if(isNaN(l)){st("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===oi,s=t.length-1,r=1;for(let o=1;o<s;++o){let a=!1,l=t[o],c=t[o+1];if(l!==c&&(o!==1||l!==t[0]))if(i)a=!0;else{let h=o*n,u=h-n,p=h+n;for(let f=0;f!==n;++f){let g=e[h+f];if(g!==e[u+f]||g!==e[p+f]){a=!0;break}}}if(a){if(o!==r){t[r]=t[o];let h=o*n,u=r*n;for(let p=0;p!==n;++p)e[u+p]=e[h+p]}++r}}if(s>0){t[r]=t[s];for(let o=s*n,a=r*n,l=0;l!==n;++l)e[a+l]=e[o+l];++r}return r!==t.length?(this.times=t.slice(0,r),this.values=e.slice(0,r*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,Js(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function Xo(d,t){for(let e=0,n=d.length;e!==n;e+=2)d[e]*=t}Lt.prototype.ValueTypeName="";Lt.prototype.TimeBufferType=Float32Array;Lt.prototype.ValueBufferType=Float32Array;Lt.prototype.DefaultInterpolation=hi;var ye=class extends Lt{constructor(t,e,n){super(t,e,n)}};ye.prototype.ValueTypeName="bool";ye.prototype.ValueBufferType=Array;ye.prototype.DefaultInterpolation=vn;ye.prototype.InterpolantFactoryMethodLinear=void 0;ye.prototype.InterpolantFactoryMethodSmooth=void 0;var Mi=class extends Lt{constructor(t,e,n,i){super(t,e,n,i)}};Mi.prototype.ValueTypeName="color";var wi=class extends Lt{constructor(t,e,n,i){super(t,e,n,i)}};wi.prototype.ValueTypeName="number";var Ai=class extends xe{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=(n-e)/(i-e),l=t*o;for(let c=l+o;l!==c;l+=4)F.slerpFlat(s,0,r,l-o,r,l,a);return s}},Mn=class extends Lt{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Ai(this.times,this.values,this.getValueSize(),t)}};Mn.prototype.ValueTypeName="quaternion";Mn.prototype.InterpolantFactoryMethodSmooth=void 0;var be=class extends Lt{constructor(t,e,n){super(t,e,n)}};be.prototype.ValueTypeName="string";be.prototype.ValueBufferType=Array;be.prototype.DefaultInterpolation=vn;be.prototype.InterpolantFactoryMethodLinear=void 0;be.prototype.InterpolantFactoryMethodSmooth=void 0;var Ti=class extends Lt{constructor(t,e,n,i){super(t,e,n,i)}};Ti.prototype.ValueTypeName="vector";var Ei=class{constructor(t,e,n){let i=this,s=!1,r=0,o=0,a,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(c){o++,s===!1&&i.onStart!==void 0&&i.onStart(c,r,o),s=!0},this.itemEnd=function(c){r++,i.onProgress!==void 0&&i.onProgress(c,r,o),r===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(c){i.onError!==void 0&&i.onError(c)},this.resolveURL=function(c){return c=c.normalize("NFC"),a?a(c):c},this.setURLModifier=function(c){return a=c,this},this.addHandler=function(c,h){return l.push(c,h),this},this.removeHandler=function(c){let h=l.indexOf(c);return h!==-1&&l.splice(h,2),this},this.getHandler=function(c){for(let h=0,u=l.length;h<u;h+=2){let p=l[h],f=l[h+1];if(p.global&&(p.lastIndex=0),p.test(c))return f}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},ma=new Ei,Ri=class{constructor(t){this.manager=t!==void 0?t:ma,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Ri.DEFAULT_MATERIAL_NAME="__DEFAULT";var Pr="\\[\\]\\.:\\/",wh=new RegExp("["+Pr+"]","g"),Lr="[^"+Pr+"]",Ah="[^"+Pr.replace("\\.","")+"]",Th=/((?:WC+[\/:])*)/.source.replace("WC",Lr),Eh=/(WCOD+)?/.source.replace("WCOD",Ah),Rh=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Lr),Ih=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Lr),Nh=new RegExp("^"+Th+Eh+Rh+Ih+"$"),Ph=["material","materials","bones","map"],fr=class{constructor(t,e,n){let i=n||nt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},nt=class d{constructor(t,e,n){this.path=e,this.parsedPath=n||d.parseTrackName(e),this.node=d.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new d.Composite(t,e,n):new d(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(wh,"")}static parseTrackName(t){let e=Nh.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);Ph.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===e||o.uuid===e)return o;let a=n(o.children);if(a)return a}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=d.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){rt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){st("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){st("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){st("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let c=0;c<t.length;c++)if(t[c].name===l){l=c;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){st("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){st("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){st("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){st("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let r=t[i];if(r===void 0){let l=e.nodeName;st("PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let a=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){st("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){st("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}a=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(a=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(a=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[a],this.setValue=this.SetterByBindingTypeAndVersioning[a][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};nt.Composite=fr;nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};nt.prototype.GetterByBindingType=[nt.prototype._getValue_direct,nt.prototype._getValue_array,nt.prototype._getValue_arrayElement,nt.prototype._getValue_toArray];nt.prototype.SetterByBindingTypeAndVersioning=[[nt.prototype._setValue_direct,nt.prototype._setValue_direct_setNeedsUpdate,nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_array,nt.prototype._setValue_array_setNeedsUpdate,nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_arrayElement,nt.prototype._setValue_arrayElement_setNeedsUpdate,nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_fromArray,nt.prototype._setValue_fromArray_setNeedsUpdate,nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var zy=new Float32Array(1);var Yo=new j,Ne=class{constructor(t,e,n=0,i=1/0){this.ray=new tn(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new $e,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):st("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Yo.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Yo),this}intersectObject(t,e=!0,n=[]){return mr(t,this,n,e),n.sort(Jo),n}intersectObjects(t,e=!0,n=[]){for(let i=0,s=t.length;i<s;i++)mr(t[i],this,n,e);return n.sort(Jo),n}};function Jo(d,t){return d.distance-t.distance}function mr(d,t,e,n){let i=!0;if(d.layers.test(t.layers)&&d.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let s=d.children;for(let r=0,o=s.length;r<o;r++)mr(s[r],t,e,!0)}}var gr=class d{static{d.prototype.isMatrix2=!0}constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let s=this.elements;return s[0]=t,s[2]=e,s[1]=n,s[3]=i,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?rt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");var Lh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ch=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Fh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Dh=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Oh=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Uh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Bh=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,zh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Vh=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,kh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Hh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Gh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Wh=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,qh=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Xh=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Yh=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Jh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Kh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,jh=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,$h=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Zh=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Qh=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,tu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,eu=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,nu=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,iu=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,su=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ru=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ou=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,au=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,lu="gl_FragColor = linearToOutputTexel( gl_FragColor );",cu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,hu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,uu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,du=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,pu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,mu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,gu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,xu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,yu=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,bu=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,_u=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,vu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Su=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Mu=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,wu=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Au=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Tu=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Eu=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ru=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Iu=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Nu=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Pu=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Lu=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Cu=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fu=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Du=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ou=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Uu=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Bu=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,zu=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Vu=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ku=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Hu=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gu=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Wu=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,qu=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Xu=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Yu=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ju=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ku=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ju=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,$u=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Zu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Qu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,td=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,ed=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,nd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,id=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,sd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,rd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,od=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ad=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,ld=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,cd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,hd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ud=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,dd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,pd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,fd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,md=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,gd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,xd=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,yd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,bd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,_d=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,vd=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Sd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Md=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,wd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ad=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Td=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Ed=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Rd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Id=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Nd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Pd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Ld=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Cd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dd=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Od=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ud=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,zd=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Vd=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,kd=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Hd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Gd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wd=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,qd=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Xd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Yd=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jd=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kd=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jd=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,$d=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zd=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Qd=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,tp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ep=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,np=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,ip=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,op=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,ap=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,lp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,hp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,up=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$={alphahash_fragment:Lh,alphahash_pars_fragment:Ch,alphamap_fragment:Fh,alphamap_pars_fragment:Dh,alphatest_fragment:Oh,alphatest_pars_fragment:Uh,aomap_fragment:Bh,aomap_pars_fragment:zh,batching_pars_vertex:Vh,batching_vertex:kh,begin_vertex:Hh,beginnormal_vertex:Gh,bsdfs:Wh,iridescence_fragment:qh,bumpmap_pars_fragment:Xh,clipping_planes_fragment:Yh,clipping_planes_pars_fragment:Jh,clipping_planes_pars_vertex:Kh,clipping_planes_vertex:jh,color_fragment:$h,color_pars_fragment:Zh,color_pars_vertex:Qh,color_vertex:tu,common:eu,cube_uv_reflection_fragment:nu,defaultnormal_vertex:iu,displacementmap_pars_vertex:su,displacementmap_vertex:ru,emissivemap_fragment:ou,emissivemap_pars_fragment:au,colorspace_fragment:lu,colorspace_pars_fragment:cu,envmap_fragment:hu,envmap_common_pars_fragment:uu,envmap_pars_fragment:du,envmap_pars_vertex:pu,envmap_physical_pars_fragment:wu,envmap_vertex:fu,fog_vertex:mu,fog_pars_vertex:gu,fog_fragment:xu,fog_pars_fragment:yu,gradientmap_pars_fragment:bu,lightmap_pars_fragment:_u,lights_lambert_fragment:vu,lights_lambert_pars_fragment:Su,lights_pars_begin:Mu,lights_toon_fragment:Au,lights_toon_pars_fragment:Tu,lights_phong_fragment:Eu,lights_phong_pars_fragment:Ru,lights_physical_fragment:Iu,lights_physical_pars_fragment:Nu,lights_fragment_begin:Pu,lights_fragment_maps:Lu,lights_fragment_end:Cu,lightprobes_pars_fragment:Fu,logdepthbuf_fragment:Du,logdepthbuf_pars_fragment:Ou,logdepthbuf_pars_vertex:Uu,logdepthbuf_vertex:Bu,map_fragment:zu,map_pars_fragment:Vu,map_particle_fragment:ku,map_particle_pars_fragment:Hu,metalnessmap_fragment:Gu,metalnessmap_pars_fragment:Wu,morphinstance_vertex:qu,morphcolor_vertex:Xu,morphnormal_vertex:Yu,morphtarget_pars_vertex:Ju,morphtarget_vertex:Ku,normal_fragment_begin:ju,normal_fragment_maps:$u,normal_pars_fragment:Zu,normal_pars_vertex:Qu,normal_vertex:td,normalmap_pars_fragment:ed,clearcoat_normal_fragment_begin:nd,clearcoat_normal_fragment_maps:id,clearcoat_pars_fragment:sd,iridescence_pars_fragment:rd,opaque_fragment:od,packing:ad,premultiplied_alpha_fragment:ld,project_vertex:cd,dithering_fragment:hd,dithering_pars_fragment:ud,roughnessmap_fragment:dd,roughnessmap_pars_fragment:pd,shadowmap_pars_fragment:fd,shadowmap_pars_vertex:md,shadowmap_vertex:gd,shadowmask_pars_fragment:xd,skinbase_vertex:yd,skinning_pars_vertex:bd,skinning_vertex:_d,skinnormal_vertex:vd,specularmap_fragment:Sd,specularmap_pars_fragment:Md,tonemapping_fragment:wd,tonemapping_pars_fragment:Ad,transmission_fragment:Td,transmission_pars_fragment:Ed,uv_pars_fragment:Rd,uv_pars_vertex:Id,uv_vertex:Nd,worldpos_vertex:Pd,background_vert:Ld,background_frag:Cd,backgroundCube_vert:Fd,backgroundCube_frag:Dd,cube_vert:Od,cube_frag:Ud,depth_vert:Bd,depth_frag:zd,distance_vert:Vd,distance_frag:kd,equirect_vert:Hd,equirect_frag:Gd,linedashed_vert:Wd,linedashed_frag:qd,meshbasic_vert:Xd,meshbasic_frag:Yd,meshlambert_vert:Jd,meshlambert_frag:Kd,meshmatcap_vert:jd,meshmatcap_frag:$d,meshnormal_vert:Zd,meshnormal_frag:Qd,meshphong_vert:tp,meshphong_frag:ep,meshphysical_vert:np,meshphysical_frag:ip,meshtoon_vert:sp,meshtoon_frag:rp,points_vert:op,points_frag:ap,shadow_vert:lp,shadow_frag:cp,sprite_vert:hp,sprite_frag:up},G={common:{diffuse:{value:new ct(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new X},alphaMap:{value:null},alphaMapTransform:{value:new X},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new X}},envmap:{envMap:{value:null},envMapRotation:{value:new X},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new X}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new X}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new X},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new X},normalScale:{value:new dt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new X},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new X}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new X}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new X}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ct(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new m},probesMax:{value:new m},probesResolution:{value:new m}},points:{diffuse:{value:new ct(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new X},alphaTest:{value:0},uvTransform:{value:new X}},sprite:{diffuse:{value:new ct(16777215)},opacity:{value:1},center:{value:new dt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new X},alphaMap:{value:null},alphaMapTransform:{value:new X},alphaTest:{value:0}}},ga={basic:{uniforms:wt([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:$.meshbasic_vert,fragmentShader:$.meshbasic_frag},lambert:{uniforms:wt([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new ct(0)},envMapIntensity:{value:1}}]),vertexShader:$.meshlambert_vert,fragmentShader:$.meshlambert_frag},phong:{uniforms:wt([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new ct(0)},specular:{value:new ct(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:$.meshphong_vert,fragmentShader:$.meshphong_frag},standard:{uniforms:wt([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new ct(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$.meshphysical_vert,fragmentShader:$.meshphysical_frag},toon:{uniforms:wt([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new ct(0)}}]),vertexShader:$.meshtoon_vert,fragmentShader:$.meshtoon_frag},matcap:{uniforms:wt([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:$.meshmatcap_vert,fragmentShader:$.meshmatcap_frag},points:{uniforms:wt([G.points,G.fog]),vertexShader:$.points_vert,fragmentShader:$.points_frag},dashed:{uniforms:wt([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$.linedashed_vert,fragmentShader:$.linedashed_frag},depth:{uniforms:wt([G.common,G.displacementmap]),vertexShader:$.depth_vert,fragmentShader:$.depth_frag},normal:{uniforms:wt([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:$.meshnormal_vert,fragmentShader:$.meshnormal_frag},sprite:{uniforms:wt([G.sprite,G.fog]),vertexShader:$.sprite_vert,fragmentShader:$.sprite_frag},background:{uniforms:{uvTransform:{value:new X},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$.background_vert,fragmentShader:$.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new X}},vertexShader:$.backgroundCube_vert,fragmentShader:$.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$.cube_vert,fragmentShader:$.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$.equirect_vert,fragmentShader:$.equirect_frag},distance:{uniforms:wt([G.common,G.displacementmap,{referencePosition:{value:new m},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$.distance_vert,fragmentShader:$.distance_frag},shadow:{uniforms:wt([G.lights,G.fog,{color:{value:new ct(0)},opacity:{value:1}}]),vertexShader:$.shadow_vert,fragmentShader:$.shadow_frag}};ga.physical={uniforms:wt([ga.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new X},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new X},clearcoatNormalScale:{value:new dt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new X},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new X},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new X},sheen:{value:0},sheenColor:{value:new ct(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new X},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new X},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new X},transmissionSamplerSize:{value:new dt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new X},attenuationDistance:{value:0},attenuationColor:{value:new ct(0)},specularColor:{value:new ct(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new X},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new X},anisotropyVector:{value:new dt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new X}}]),vertexShader:$.meshphysical_vert,fragmentShader:$.meshphysical_frag};var dp=new X;dp.set(-1,0,0,0,1,0,0,0,1);var qw={[br]:"LINEAR_TONE_MAPPING",[_r]:"REINHARD_TONE_MAPPING",[vr]:"CINEON_TONE_MAPPING",[Sr]:"ACES_FILMIC_TONE_MAPPING",[wr]:"AGX_TONE_MAPPING",[Ar]:"NEUTRAL_TONE_MAPPING",[Mr]:"CUSTOM_TONE_MAPPING"};var Xw=new Float32Array(16),Yw=new Float32Array(9),Jw=new Float32Array(4);var Kw={[br]:"Linear",[_r]:"Reinhard",[vr]:"Cineon",[Sr]:"ACESFilmic",[wr]:"AgX",[Ar]:"Neutral",[Mr]:"Custom"};var jw={[Ko]:"SHADOWMAP_TYPE_PCF",[jo]:"SHADOWMAP_TYPE_VSM"};var $w={[sa]:"ENVMAP_TYPE_CUBE",[Er]:"ENVMAP_TYPE_CUBE",[ra]:"ENVMAP_TYPE_CUBE_UV"};var Zw={[Er]:"ENVMAP_MODE_REFRACTION"};var Qw={[yr]:"ENVMAP_BLENDING_MULTIPLY",[ea]:"ENVMAP_BLENDING_MIX",[na]:"ENVMAP_BLENDING_ADD"};var pp=new X;pp.set(-1,0,0,0,1,0,0,0,1);var tA=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);var wn={walkSpeed:1.4,runSpeed:5,jogSpeed:3,runStartSpeed:1.7,runTransition:.6,acceleration:1.5,deceleration:2.5,speedEasing:.35,stepFrequency:1.9,minStepFrequency:1.4,stepLength:.8,stepWidth:null,stepHeight:.045,dutyFactor:.61,walkLandingLead:.8,jogStepFrequency:2.9,jogStepLength:1.2,jogDutyFactor:.35,jogStepHeight:.15,jogLean:10,jogArmSwing:25,runStepFrequency:3.2,runStepLength:1.7,runDutyFactor:.28,runStepHeight:.3,runHeelLiftAngle:45,runHeelStrikeAngle:2,runCrouch:.08,runBounce:.03,runLandingLead:.6,runLean:14,walkLean:0,ankleBack:.03,idleArmAbduction:10,idleElbowBend:14,idleArmForward:-4,runArmAbduction:9,runElbowBend:100,runArmSwing:40,runElbowSwingBend:10,runArmInward:30,crouchDepth:.32,crouchHipBack:.1,crouchPelvisTilt:15,crouchLean:28,crouchGaze:12,crouchKneeOut:18,crouchStepWidth:.08,crouchToeOut:15,crouchStagger:.35,crouchHeelLift:40,crouchElbowBend:25,crouchArmForward:18,crouchArmSpread:22,crouchArmSwing:1,crouchMaxSpeed:.8,crouchRate:1.8,narrowWidth:.3,narrowStepWidth:.03,narrowMaxSpeed:.6,narrowArmAbduction:50,narrowElbowBend:15,narrowArmForward:5,narrowArmSwing:3,narrowArmTilt:10,narrowTouchRelax:.85,narrowGaze:20,narrowRate:2,ledgeWidth:.45,ledgeStepWidth:.15,ledgeMaxSpeed:.35,ledgeKneeBend:15,ledgeArmAbduction:14,ledgeArmForward:-12,ledgeElbowBend:12,ledgeGaze:30,ledgeRate:1.5,gravity:9.81,jumpSpeed:3.2,jumpCrouch:.12,jumpToeOff:30,jumpTuck:.22,jumpLandingPrep:.22,landingAbsorb:.05,maxLandingDip:.25,landingTime:.45,liftFraction:.22,plantFraction:.08,heelLiftAngle:55,heelStrikeAngle:20,variation:1,standKneeBend:5,stanceKneeBend:12,loadingKneeBend:14,idleStepThreshold:.03,idleTurnThreshold:8,turnSpeed:60,turnAcceleration:240,maxLateralAcceleration:3.2,maxTurnPerStep:60,turnSlowdown:.45,lateralShift:.25,lateralShiftResponse:20,toeClearance:.02,maxExtraStepHeight:.3,maxStepUp:.35,maxStepDown:.35,maxSlope:35,maxGapStep:.5,maxGapJump:1,maxGapJumpRun:1.5,groundProbeHeight:1.5,groundProbeDepth:2.5,footProbeHeight:.5,footProbeDepth:.6,footProbeTolerance:.002,kneePoleDistance:.6,pelvisRotation:5,pelvisObliquity:4,pelvisTilt:3,pelvisTiltSwing:2,pelvisFrequency:2.5,pelvisDamping:.7,spineCounterRotation:.6,chestCounterRotation:.6,chestRollShare:.35,leanPerAcceleration:4,maxLean:6,headStabilization:.8,headTurnLead:.6,maxHeadTurn:45,chestTurnLead:.3,maxChestTurn:20,maxTurnLean:8,trunkFrequency:4,trunkDamping:.6,trunkInertia:.5,shoulderTilt:.5,headInertia:1.6,armAbduction:6,armForward:0,elbowBend:22,armSwing:15,elbowSwingBend:12,armSwingFrequency:3.5,armSwingDamping:.7,armInertia:2,shoulderSwing:.25,shoulderDrop:3,shoulderForward:0,forearmFrequency:3,handFrequency:4,fingerCurl:1,fingerFrequency:3.5,touchReachTime:.75,touchReleaseTime:.65,touchHoldTime:.25,touchMaxReach:.82,touchCooldown:.3,touchCurveRadius:0};var rA=new F,Cr=new m;function Fr(d,t){Cr.copy(t),d.parent&&(d.parent.updateWorldMatrix(!0,!1),d.parent.worldToLocal(Cr)),d.position.copy(Cr),d.updateWorldMatrix(!1,!0)}function pt(){return{point:new m,normal:new m(0,1,0),distance:0}}var Dr=1e3,Or=1e-7,fp=new m(0,-1,0),mp=new m(0,1,0);function xa(d){let t=d.object.material;if(!t||!d.face)return!1;let e=Array.isArray(t)?t[d.face.materialIndex]:t;return e!==void 0&&e.side!==Ni}var An=class{targets;raycaster=new Ne;normalMatrix=new X;above=new m;hits=[];constructor(t){this.targets=t}castDown(t,e,n){this.raycaster.set(this.above.set(t.x,t.y+Dr,t.z),fp),this.raycaster.near=0,this.raycaster.far=Dr+e,this.hits.length=0,this.raycaster.intersectObjects(this.targets,!0,this.hits);let i,s;for(let o of this.hits){if(o.point.y<=t.y){s=o;break}o.point.y>=t.y+Or&&xa(o)&&(i=o)}let r=i&&!this.ceilingBelow(t,i.point.y)?i:s;return r?(this.fill(r,n),n.distance=t.y-r.point.y,!0):!1}ceilingBelow(t,e){return this.raycaster.set(t,mp),this.raycaster.near=0,this.raycaster.far=e-t.y-Or,this.hits.length=0,this.raycaster.intersectObjects(this.targets,!0,this.hits),this.hits.some(xa)}fill(t,e){e.point.copy(t.point);let n=t.normal??t.face?.normal;n?(this.normalMatrix.getNormalMatrix(t.object.matrixWorld),e.normal.copy(n).applyMatrix3(this.normalMatrix).normalize(),e.normal.y<0&&e.normal.negate()):e.normal.set(0,1,0)}};var Tn=new m(0,1,0),ya=50,ba=20*Math.PI/180,gp=1,Li=class{targetSpeed=0;targetHeading=0;speedLimit=Number.POSITIVE_INFINITY;turnRateScale=1;brakeScale=1;brakeBoost=1;accelerationScale=1;groundLine=null;gapLine=null;predictedAngularVelocity=0;facingTarget=0;facingWanted=0;resetHeading=0;headingOverride=Number.NaN;shiftScale=1;state;root;detector;config;forwardLocal;baseRotation;pos=new m;rootHit=pt();q=new F;qParent=new F;qHeading=new F;tmp=new m;lateral=new m;shiftAmount=0;shiftVelocity=0;facingRate=0;speedRate=0;followed=Number.NaN;drift=new m;ledge=new m;written=new m(Number.NaN,0,0);rawGround=Number.NaN;constructor(t,e,n,i){this.root=t,this.detector=n,this.config=i,t.updateWorldMatrix(!0,!1),this.baseRotation=t.getWorldQuaternion(new F),this.forwardLocal=e.clone().applyQuaternion(t.getWorldQuaternion(new F).invert()),this.state={position:new m,velocity:new m,speed:0,acceleration:0,forward:new m,travel:new m,heading:0,angularVelocity:0,facingOffset:0,turnRate:0,grounded:!0,groundHeight:0,groundUp:1,airborne:!1,verticalVelocity:0,landingSpeed:0,timeSinceLanding:0,supportWeights:{left:.5,right:.5},supportCenter:new m,shift:new m,com:new m},this.refreshState()}reset(){this.state.speed=0,this.state.acceleration=0,this.speedRate=0,this.state.heading=this.resetHeading,this.state.angularVelocity=0,this.state.facingOffset=0,this.state.turnRate=0,this.facingRate=0,this.facingTarget=0,this.headingOverride=Number.NaN,this.shiftScale=1,this.state.airborne=!1,this.state.verticalVelocity=0,this.state.landingSpeed=0,this.state.timeSinceLanding=0,this.targetHeading=this.resetHeading,this.applyHeading(),this.shiftAmount=0,this.shiftVelocity=0,this.state.shift.set(0,0,0),this.readRoot(),this.snapToGround(1,ya),this.writeRoot(),this.refreshState()}shift(t){this.readRoot(),this.pos.add(t),this.writeRoot(),this.followed+=t.y;let e=this.state;e.supportCenter.add(t),e.com.add(t),e.groundHeight+=t.y}jump(t,e=0){if(this.state.airborne)return;this.state.airborne=!0,this.state.angularVelocity=0,this.facingRate=0,this.state.turnRate=0;let n=this.config.gravity;this.state.verticalVelocity=t-n*e,this.readRoot(),this.pos.y+=t*e-.5*n*e*e,this.writeRoot()}leap(t,e,n,i=0){this.state.airborne||(this.state.heading=n,this.state.facingOffset=0,this.headingOverride=Number.NaN,this.facingTarget=0,this.state.speed=e,this.speedRate=0,this.applyHeading(),this.refreshState(),this.jump(t,i))}timeToLand(t=Number.NaN){let e=this.state;if(!e.airborne)return 0;let n=this.config.gravity,i=Math.max(e.position.y-(Number.isNaN(t)?e.groundHeight:t),0);return(e.verticalVelocity+Math.sqrt(e.verticalVelocity**2+2*n*i))/n}update(t){if(this.state.landingSpeed=0,this.state.timeSinceLanding=0,this.ledge.set(0,0,0),this.state.airborne){this.updateAirborne(t);return}let e=this.nextTurn(this.state.heading,this.state.angularVelocity,t,this.state.speed);this.state.heading=e.heading,this.state.angularVelocity=e.angularVelocity;let n=this.nextFacing(this.state.facingOffset,this.facingRate,t);this.state.facingOffset=n.offset,this.facingRate=n.rate,this.state.turnRate=e.angularVelocity+n.rate,this.applyHeading();let i=this.state.speed,s=this.nextSpeed(i,this.speedRate,t);if(this.state.speed=s.speed,this.speedRate=s.rate,t>0){let a=(this.state.speed-i)/t;this.state.acceleration+=(a-this.state.acceleration)*(1-Math.exp(-8*t))}this.refreshState(),this.readRoot(),this.pos.distanceToSquared(this.written)>1e-10&&(this.followed=Number.NaN);let r=this.pos.x,o=this.pos.z;this.pos.addScaledVector(this.state.velocity,t),this.pos.x+=this.drift.x,this.pos.z+=this.drift.z,this.drift.set(0,0,0),this.snapToGround(1-Math.exp(-10*t),this.config.groundProbeDepth,r,o),this.writeRoot()}updateAirborne(t){let e=this.state,n=this.pos;this.refreshState(),this.readRoot(),n.addScaledVector(e.velocity,t),e.verticalVelocity-=this.config.gravity*t,n.y+=e.verticalVelocity*t,e.acceleration=0,this.speedRate=0,this.followed=Number.NaN,this.tmp.set(n.x,n.y+this.config.groundProbeHeight,n.z);let i=this.detector.castDown(this.tmp,ya,this.rootHit);(!i||this.rootHit.distance>=0)&&(e.grounded=i,i&&(e.groundHeight=this.rootHit.point.y)),e.grounded&&e.verticalVelocity<=0&&n.y<=e.groundHeight&&(e.timeSinceLanding=Math.min((e.groundHeight-n.y)/Math.max(-e.verticalVelocity,1e-6),t),n.y=e.groundHeight,e.landingSpeed=-e.verticalVelocity,e.verticalVelocity=0,e.airborne=!1),this.writeRoot()}updateWeightShift(t,e,n){let i=this.state;i.supportWeights.left=n.left,i.supportWeights.right=n.right;let s=n.left+n.right;s>1e-6?i.supportCenter.copy(e.left).multiplyScalar(n.left/s).addScaledVector(e.right,n.right/s):i.supportCenter.copy(i.position),this.lateral.crossVectors(Tn,i.forward).normalize();let r=this.tmp.subVectors(i.supportCenter,i.position).dot(this.lateral)*this.config.lateralShift*this.shiftScale,o=this.config.lateralShiftResponse,a=o*o*(r-this.shiftAmount)-2*o*this.shiftVelocity;this.shiftVelocity+=a*t,this.shiftAmount+=this.shiftVelocity*t,i.shift.copy(this.lateral).multiplyScalar(this.shiftAmount)}isTurning(){return Math.abs(ft(this.headingTarget-this.state.heading))>.01||Math.abs(this.state.angularVelocity)>.01||Math.abs(this.facingTarget-this.state.facingOffset)>.01||Math.abs(this.facingRate)>.01}get headingTarget(){return Number.isNaN(this.headingOverride)?this.targetHeading:this.headingOverride}turnRemaining(){return ft(this.headingTarget-this.state.heading)+(this.facingTarget-this.state.facingOffset)}turnTravel(t){let e=this.state;e.heading+=t,e.facingOffset=ft(e.facingOffset-t),e.angularVelocity=0,e.travel.applyAxisAngle(Tn,t)}reverseTravel(){let t=this.state;t.heading+=Math.PI,t.facingOffset=ft(t.facingOffset-Math.PI),this.facingTarget=ft(this.facingTarget-Math.PI),Number.isNaN(this.headingOverride)||(this.headingOverride=ft(this.headingOverride+Math.PI)),t.travel.negate()}predict(t,e,n){let s=t/10,r=this.state.speed,o=this.speedRate,a=this.state.heading,l=this.state.angularVelocity,c=this.state.facingOffset,h=this.facingRate;e.set(0,0,0);for(let p=0;p<10;p++){let f=this.nextSpeed(r,o,s,this.cappedTargetSpeed(a)),g=this.nextTurn(a,l,s,r),x=this.nextFacing(c,h,s),y=(a+g.heading)/2;this.dirAt(y-this.state.heading,this.tmp),e.addScaledVector(this.tmp,(r+f.speed)/2*s),r=f.speed,o=f.rate,a=g.heading,l=g.angularVelocity,c=x.offset,h=x.rate}let u=a-this.state.heading;return this.dirAt(u,n).multiplyScalar(r),this.predictedAngularVelocity=l+h,u+c-this.state.facingOffset}dirAt(t,e){return e.copy(this.state.travel).applyAxisAngle(Tn,t)}nextFacing(t,e,n){let i=this.facingTarget-t;if(i===0&&e===0)return{offset:t,rate:e};let s=this.config.turnSpeed*this.turnRateScale*Math.PI/180,r=this.config.turnAcceleration*this.turnRateScale*Math.PI/180,o=Math.sign(i)*Math.min(s,Math.sqrt(2*r*Math.abs(i)),6*Math.abs(i)),a=Pi(e,o,r*n);return Math.abs(i)<1e-4&&Math.abs(a)<.001?{offset:this.facingTarget,rate:0}:{offset:t+a*n,rate:a}}nextTurn(t,e,n,i){let s=Math.min(this.config.turnSpeed*this.turnRateScale*Math.PI/180,this.config.maxLateralAcceleration/i),r=this.config.turnAcceleration*this.turnRateScale*Math.PI/180,o=ft(this.headingTarget-t),a=Math.sign(o)*Math.min(s,Math.sqrt(2*r*Math.abs(o)),6*Math.abs(o)),l=Pi(e,a,r*n);return{heading:t+l*n,angularVelocity:l}}applyHeading(){this.root.updateWorldMatrix(!0,!1);let t=this.q.copy(this.baseRotation).premultiply(this.qHeading.setFromAxisAngle(Tn,this.state.heading+this.state.facingOffset));this.root.parent?this.root.quaternion.copy(this.root.parent.getWorldQuaternion(this.qParent).invert().multiply(t)):this.root.quaternion.copy(t),this.root.updateWorldMatrix(!1,!1)}readRoot(){this.root.updateWorldMatrix(!0,!1),this.root.getWorldPosition(this.pos)}writeRoot(){Fr(this.root,this.pos),this.state.position.copy(this.pos),this.written.copy(this.pos)}nextSpeed(t,e,n,i=this.cappedTargetSpeed()){let s=i-t,r=s>0?this.accelerationScale:Math.max(this.brakeScale,this.brakeBoost),o=(s>0?this.config.acceleration:this.config.deceleration)*r,a=this.config.speedEasing/r;if(!(a>0)||!(n>0)){let g=Pi(t,i,o*n);return{speed:g,rate:n>0?(g-t)/n:0}}let l=o/a,c=6/a,h=Math.sign(s)*Math.min(o,Math.sqrt(2*l*Math.abs(s)),c*Math.abs(s)),u=Math.sign(h)===Math.sign(e)&&Math.abs(h)<Math.abs(e),p=Pi(e,h,(u?2:1)*l*n),f=t+p*n;return(i-f)*s<=0||Math.abs(i-f)<1e-4*o*a?{speed:i,rate:0}:{speed:Math.max(f,0),rate:p}}cappedTargetSpeed(t=this.state.heading){return Math.min(Math.max(this.targetSpeed,0),this.config.runSpeed,this.speedLimit)*this.turnSpeedFactor(ft(this.headingTarget-t))}turnSpeedFactor(t){let e=Math.min(Math.max((Math.abs(t)-ba)/(Math.PI-ba),0),1);return 1-this.config.turnSlowdown*e*e*(3-2*e)}stoppingDistance(t=this.state.speed){if(!(this.config.speedEasing>0))return t*t/(2*this.config.deceleration);let e=1/120,n=t,i=t===this.state.speed?this.speedRate:0,s=0;for(let r=0;r<2400&&n>0;r++){let o=this.nextSpeed(n,i,e,0);s+=(n+o.speed)/2*e,n=o.speed,i=o.rate}return s}refreshState(){let t=this.state;this.root.getWorldQuaternion(this.q),t.forward.copy(this.forwardLocal).applyQuaternion(this.q).setY(0).normalize(),t.travel.copy(t.forward),t.facingOffset!==0&&t.travel.applyAxisAngle(Tn,-t.facingOffset),t.velocity.copy(t.travel).multiplyScalar(t.speed),this.root.getWorldPosition(t.position)}snapToGround(t,e=this.config.groundProbeDepth,n=Number.NaN,i=Number.NaN){let s=this.pos,r=this.groundTarget(e),o=this.rawGround,a=Math.hypot(s.x-n,s.z-i),l=a>0&&this.gapLine&&this.isLedge(this.followed,r,a)?this.gapLine(n,i,s.x,s.z,this.followed):Number.NaN;if(Number.isFinite(l))r=l,o=l;else if(a>0&&this.isLedge(this.followed,r,a)){let c=s.x,h=s.z;s.x=n,s.z=i;let u=this.groundTarget(e);this.isLedge(u,r,a)?(r=u,o=this.rawGround,this.ledge.set(c-n,0,h-i).normalize(),this.state.speed=0,this.state.velocity.set(0,0,0),this.speedRate=0):(s.x=c,s.z=h)}this.followed=r,this.state.grounded=Number.isFinite(r),this.state.grounded&&(this.state.groundHeight=Number.isNaN(o)?r:o,s.y+=(r-s.y)*t)}groundTarget(t){let e=this.pos,{groundProbeHeight:n}=this.config;this.tmp.set(e.x,e.y+n,e.z);let i=this.detector.castDown(this.tmp,n+t,this.rootHit);return this.rawGround=i?this.rootHit.point.y:Number.NaN,this.state.groundUp=i?this.rootHit.normal.y:1,this.groundLine?this.groundLine(e,this.rawGround):this.rawGround}isLedge(t,e,n){if(!Number.isFinite(t))return!1;if(!Number.isFinite(e))return!0;let i=n*gp;return e-t>this.config.maxStepUp+i||t-e>this.config.maxStepDown+i}};function ft(d){return d-2*Math.PI*Math.floor((d+Math.PI)/(2*Math.PI))}function Pi(d,t,e){return Math.abs(t-d)<=e?t:d+Math.sign(t-d)*e}var xp=new m(0,1,0),yp=.25,bp=Math.cos(Math.PI/6),_p=120*Math.PI/180,vp=30*Math.PI/180,Sp=2.5,Mp=2.5,wp=.32,Ap=1.6,Tp=.45,Ep=150*Math.PI/180,Rp=170*Math.PI/180,_a=.75,Ip=1.5,Np=.3,Pp=3,va=.4,Lp=.35,Cp=3*Math.PI/180,sn={arriveRadius:.05,maxWalkTurnAngle:75,headingLockRadius:.4,stopTolerance:.1},En=class{config;target=new m;active=!1;run=!1;path=[];pathIndex=0;narrow=[];arrival=new m(Number.NaN,0,0);facing=!1;braking=!1;pivoting=!1;exiting=!1;pivotDirection=1;controller;toTarget=new m;cross=new m;pathStart=new m;aim=new m;constructor(t,e={}){this.controller=t,this.config={...sn,...e}}setTarget(t,e=!1,n=[],i=[],s){if(this.target.copy(t),this.run=e,this.active=!0,this.braking=!1,this.facing=!1,s&&!Number.isNaN(s.x)?this.arrival.copy(s):this.arrival.x=Number.NaN,Number.isNaN(this.arrival.x)?this.controller.standTarget.x=Number.NaN:this.controller.standTarget.copy(n.length>0?n[n.length-1]:t),this.pivoting=!1,this.exiting=!1,this.path.length=0,this.narrow.length=0,this.pathIndex=0,n.length>1||n.length===1&&i[0]){for(let r of n)this.path.push(r.clone());for(let r=0;r<n.length;r++)this.narrow.push(i[r]??!1);this.target.copy(this.path[this.path.length-1]),this.pathStart.copy(this.controller.body.state.position)}this.controller.targetHeading=this.headingTo(this.aimPoint())}shift(t){this.target.add(t),this.pathStart.add(t);for(let e of this.path)e.add(t)}aimPoint(){let t=this.path;if(t.length===0)return this.target;let e=this.controller.body.state.position,n=(this.narrowAhead()>=0?Np:_a)*this.controller.config.stepLength,i=this.pathIndex===0?this.pathStart:t[this.pathIndex-1],s=0;for(;this.pathIndex<t.length;){let c=t[this.pathIndex],h=c.x-i.x,u=c.z-i.z,p=h*h+u*u;s=p>1e-12?((e.x-i.x)*h+(e.z-i.z)*u)/p:1;let f=Math.hypot(c.x-e.x,c.z-e.z)<n/2||s>.5&&this.beyond(this.pathIndex,e);if(s<1&&!f||this.pathIndex===t.length-1)break;i=c,this.pathIndex++}let r=t[this.pathIndex];s=Math.min(Math.max(s,0),1);let o=i.x+(r.x-i.x)*s,a=i.z+(r.z-i.z)*s,l=n;for(let c=this.pathIndex;c<t.length;c++){let h=t[c],u=Math.hypot(h.x-o,h.z-a);if(u>=l)return this.aim.set(o+(h.x-o)*l/u,h.y,a+(h.z-a)*l/u);l-=u,o=h.x,a=h.z}return this.target}narrowAhead(){let t=this.path;if(!this.narrow.includes(!0))return-1;let e=this.controller.body.state.position,n=Ip*this.controller.config.stepLength,i=e,s=0;for(let r=this.pathIndex;r<t.length&&s<=n;r++){if(this.narrow[r])return r;s+=Math.hypot(t[r].x-i.x,t[r].z-i.z),i=t[r]}return-1}beyond(t,e){if(t+1>=this.path.length)return!1;let n=this.path[t],i=this.path[t+1],s=i.x-n.x,r=i.z-n.z,o=Math.hypot(s,r);if(o<1e-6)return!0;let a=((e.x-n.x)*s+(e.z-n.z)*r)/o,l=Math.abs((e.x-n.x)*r-(e.z-n.z)*s)/o;return a>0&&l<_a*this.controller.config.stepLength/2}alignment(t){let e=t===0?this.pathStart:this.path[t-1],n=this.path[t],i=Math.hypot(n.x-e.x,n.z-e.z);if(i<1e-6)return 1;let s=this.controller.body.state.travel;return((n.x-e.x)*s.x+(n.z-e.z)*s.z)/i}narrowToEnd(){if(this.path.length===0)return!1;for(let t=this.pathIndex;t<this.path.length;t++)if(!this.narrow[t])return!1;return!0}alignToNarrow(t){let e=this.narrowAhead(),n=this.controller.body.state;if(e<0||n.airborne)return;let i=e===0?this.pathStart:this.path[e-1],s=this.path[e],r=s.x-i.x,o=s.z-i.z,a=Math.hypot(r,o);if(a<1e-6)return;let l=-o/a,c=r/a,h=(n.position.x-i.x)*l+(n.position.z-i.z)*c,u=va*this.controller.config.stepLength*t,p=Math.max(-u,Math.min(u,-h*(1-Math.exp(-Pp*t))));this.controller.body.drift.x+=l*p,this.controller.body.drift.z+=c*p}arrive(){if(Number.isNaN(this.arrival.x)){this.active=!1;return}this.facing=!0,this.face()}face(t=0){let e=this.controller.body.state;this.controller.targetSpeed=0;let n=this.target.x-e.position.x,i=this.target.z-e.position.z,s=Math.hypot(n,i),r=Math.min(s,va*this.controller.config.stepLength*t);s>1e-6&&(this.controller.body.drift.x+=n/s*r,this.controller.body.drift.z+=i/s*r),this.controller.targetHeading=this.headingTo(this.toTarget.copy(e.position).add(this.arrival)),Math.abs(ft(this.controller.targetHeading-e.heading))<Cp&&!this.controller.body.isTurning()&&(this.active=!1,this.controller.standTarget.x=Number.NaN)}cancel(){this.active&&(this.active=!1,this.controller.targetSpeed=0,this.controller.standTarget.x=Number.NaN,this.controller.stopPoint.x=Number.NaN)}remaining(){if(!this.active)return 0;let t=this.controller.body.state.position;if(this.path.length===0)return this.distance();let e=t,n=0;for(let i=this.pathIndex;i<this.path.length;i++)n+=Math.hypot(this.path[i].x-e.x,this.path[i].z-e.z),e=this.path[i];return n}distance(){if(!this.active)return 0;let t=this.controller.body.state.position;return Math.hypot(this.target.x-t.x,this.target.z-t.z)}update(t=0){if(this.updateTurnLimits(),this.active?this.controller.stopPoint.copy(this.target):this.controller.stopPoint.x=Number.NaN,!this.active)return;if(this.facing){this.face(t);return}t>0&&this.alignToNarrow(t);let e=this.config,n=this.controller.config,i=this.distance(),s=this.controller.body.state;if(s.airborne)return;let o=this.pathIndex===this.path.length-1&&this.narrow[this.pathIndex]?this.target:this.aimPoint(),a=o!==this.target,l=this.narrowToEnd(),c=l?this.remaining():i,h=this.controller.jumping.phase;if(h!=="GROUNDED"){if(h!=="LANDING")return;(!a||l)&&c-e.arriveRadius<=this.controller.body.stoppingDistance(s.speed)&&(this.braking=!0),this.braking&&(this.controller.targetSpeed=0);return}if(this.braking){this.controller.targetSpeed=0,s.speed<.001&&(i<=e.arriveRadius+e.stopTolerance?this.arrive():this.braking=!1);return}let u=this.headingTo(o)-s.heading,p=a?Math.hypot(o.x-s.position.x,o.z-s.position.z):i,f=this.controller.body.stoppingDistance(s.speed);if((!a||l)&&c-e.arriveRadius<=f&&Math.cos(u)>bp){this.braking=!0,this.controller.targetSpeed=0;return}if(!this.pivoting&&Math.abs(u)>_p&&p>e.headingLockRadius){this.pivoting=!0;let A=Math.abs(u)>Ep&&s.speed<=n.walkSpeed;this.pivotDirection=A?this.openStepDirection():Math.sign(u)||1}else this.pivoting&&Math.abs(u)<vp&&(this.pivoting=!1,this.exiting=!0);if(this.pivoting){let A=Math.sign(u)===this.pivotDirection||Math.abs(u)<Math.PI/2?u:u+2*Math.PI*this.pivotDirection;this.controller.targetHeading=s.heading+this.pivotDirection*Math.min(Math.abs(A),Rp),this.controller.targetSpeed=wp*n.walkSpeed,this.updateTurnLimits();return}if(a||i>e.headingLockRadius)this.controller.targetHeading=s.heading+u;else if(i*Math.cos(u)<=e.arriveRadius){this.controller.targetSpeed=0,this.arrive();return}let g=Math.abs(ft(this.controller.targetHeading-s.heading)),x=Math.cos(e.maxWalkTurnAngle*Math.PI/180),y=Sa((Math.cos(g)-x)/(1-x)),b=this.narrowAhead(),_=b>=0?Math.min(this.cruiseSpeed(),n.narrowMaxSpeed*Math.max(Lp,this.alignment(b))):this.cruiseSpeed(),S=n.turnSpeed*Math.PI/180,v=2*Math.max(Math.abs(Math.sin(u)),.001),M=Math.min(S*p/v,Math.sqrt(n.maxLateralAcceleration*p/v)),T=S*p*yp;this.controller.targetSpeed=Math.min(_,M)*y+Math.min(_,T)*(1-y)}updateTurnLimits(){let t=this.controller.body,e=this.controller.config,n=e.turnSpeed*Math.PI/180,s=this.active&&(this.pivoting||Math.abs(t.state.angularVelocity)>n)?1-Fp(t.state.speed/e.walkSpeed):0;t.turnRateScale=1+(Sp-1)*s,t.brakeScale=this.active&&this.pivoting?Ap:1,this.exiting&&(!this.active||this.pivoting||t.state.speed>=.95*this.cruiseSpeed())&&(this.exiting=!1),t.accelerationScale=this.exiting?Tp:1,this.controller.gait.turnPerStepScale=1+(Mp-1)*s}openStepDirection(){let t=this.controller.gait;return(["left","right"].filter(n=>t.isStance(n)).sort((n,i)=>t.footPhase(i)-t.footPhase(n))[0]??"right")==="left"?1:-1}cruiseSpeed(){let t=this.controller.config;return this.run?Math.min(t.jogSpeed,t.runSpeed):t.walkSpeed}headingTo(t){let e=this.controller.body.state;if(this.toTarget.subVectors(t,e.position).setY(0),this.toTarget.lengthSq()<1e-8)return this.controller.targetHeading;let n=e.travel,i=this.cross.crossVectors(n,this.toTarget).dot(xp),s=n.dot(this.toTarget);return e.heading+Math.atan2(i,s)}};function Sa(d){return Math.min(Math.max(d,0),1)}function Fp(d){let t=Sa(d);return t*t*(3-2*t)}var Ur=.8789660528788095,Ma=["stepLength","stepWidth","stepHeight","ankleBack","jogStepLength","jogStepHeight","runStepLength","runStepHeight","runCrouch","runBounce","crouchDepth","crouchHipBack","crouchStepWidth","crouchStagger","narrowWidth","narrowStepWidth","ledgeWidth","ledgeStepWidth","jumpCrouch","jumpTuck","maxLandingDip","idleStepThreshold","toeClearance","maxExtraStepHeight","maxStepUp","maxStepDown","maxGapStep","maxGapJump","maxGapJumpRun","groundProbeHeight","groundProbeDepth","footProbeHeight","footProbeDepth","footProbeTolerance","kneePoleDistance","shoulderForward","arriveRadius","headingLockRadius","stopTolerance","touchCurveRadius"],wa=["walkSpeed","runSpeed","jogSpeed","runStartSpeed","runTransition","crouchMaxSpeed","narrowMaxSpeed","ledgeMaxSpeed","jumpSpeed"],Aa=["acceleration","deceleration","gravity","maxLateralAcceleration"],Ta=["leanPerAcceleration","armInertia","trunkInertia","headInertia"],Pe=Object.freeze({...wn,...sn}),Le=class extends Error{problems;constructor(t){super(`Invalid configuration:
- ${t.join(`
- `)}`),this.name="ConfigError",this.problems=t}},Dp=["walkSpeed","runSpeed","jogSpeed","runStartSpeed","acceleration","deceleration","stepFrequency","minStepFrequency","jogStepFrequency","runStepFrequency","stepLength","jogStepLength","runStepLength","turnSpeed","turnAcceleration","maxTurnPerStep","maxLateralAcceleration","crouchMaxSpeed","crouchRate","narrowMaxSpeed","narrowRate","ledgeMaxSpeed","ledgeRate","gravity","jumpSpeed","jumpCrouch","landingTime","touchReachTime","touchReleaseTime","armSwingFrequency","armSwingDamping","trunkFrequency","trunkDamping","forearmFrequency","handFrequency","fingerFrequency","pelvisFrequency","pelvisDamping"],Op=["dutyFactor","jogDutyFactor","runDutyFactor"],Up=["liftFraction","plantFraction"],Br=["kneePoleDistance"];function Ci(d,t=Pe){let e=[],n={...t,...d};for(let s of Object.keys(d))s in Pe||e.push(`unknown parameter "${s}"`);for(let[s,r]of Object.entries(d))s in Pe&&(s==="stepWidth"&&r===null||(typeof r!="number"||!Number.isFinite(r))&&e.push(`"${s}" must be a finite number (received: ${String(r)})`));if(e.length>0)throw new Le(e);let i=s=>n[s];for(let s of Dp)i(s)>0||e.push(`"${s}" must be > 0 (got ${i(s)})`);for(let s of Op)i(s)>0&&i(s)<1||e.push(`"${s}" must be between 0 and 1, exclusive (got ${i(s)})`);for(let s of Up)i(s)>=0&&i(s)<1||e.push(`"${s}" must be in [0, 1) (got ${i(s)})`);i("variation")<0&&e.push(`"variation" must be \u2265 0 (got ${i("variation")})`),(i("turnSlowdown")<0||i("turnSlowdown")>1)&&e.push(`"turnSlowdown" must be between 0 and 1 (got ${i("turnSlowdown")})`),(i("chestRollShare")<0||i("chestRollShare")>1)&&e.push(`"chestRollShare" must be between 0 and 1 (got ${i("chestRollShare")})`),(i("shoulderTilt")<0||i("shoulderTilt")>1)&&e.push(`"shoulderTilt" must be between 0 and 1 (got ${i("shoulderTilt")})`),i("headInertia")<0&&e.push(`"headInertia" must be \u2265 0 (got ${i("headInertia")})`),(i("narrowTouchRelax")<0||i("narrowTouchRelax")>1)&&e.push(`"narrowTouchRelax" must be between 0 and 1 (got ${i("narrowTouchRelax")})`),i("fingerCurl")<0&&e.push(`"fingerCurl" must be \u2265 0 (got ${i("fingerCurl")})`),i("maxSlope")>0&&i("maxSlope")<=90||e.push(`"maxSlope" must be in (0, 90] (got ${i("maxSlope")})`),i("touchMaxReach")>0&&i("touchMaxReach")<=1||e.push(`"touchMaxReach" must be in (0, 1] (got ${i("touchMaxReach")})`);for(let s of["crouchStepWidth","crouchArmSwing","crouchHeelLift","narrowWidth","narrowStepWidth","narrowArmTilt","ledgeWidth","ledgeStepWidth","maxGapStep","maxGapJump","maxGapJumpRun"])i(s)<0&&e.push(`"${s}" must be \u2265 0 (got ${i(s)})`);for(let s of["touchHoldTime","touchCooldown","touchCurveRadius"])i(s)<0&&e.push(`"${s}" must be \u2265 0 (got ${i(s)})`);if(i("speedEasing")<0&&e.push(`"speedEasing" must be \u2265 0 (got ${i("speedEasing")})`),n.stepWidth!==null&&i("stepWidth")<0&&e.push(`"stepWidth" must be \u2265 0 or null (got ${i("stepWidth")})`),i("runSpeed")<i("walkSpeed")&&e.push(`"runSpeed" (${i("runSpeed")}) cannot be less than "walkSpeed" (${i("walkSpeed")})`),i("jogSpeed")<i("runStartSpeed")&&e.push(`"jogSpeed" (${i("jogSpeed")}) cannot be less than "runStartSpeed" (${i("runStartSpeed")})`),i("runStartSpeed")>i("runSpeed")&&e.push(`"runStartSpeed" (${i("runStartSpeed")}) cannot be greater than "runSpeed" (${i("runSpeed")})`),i("minStepFrequency")>i("stepFrequency")&&e.push(`"minStepFrequency" (${i("minStepFrequency")}) cannot be greater than "stepFrequency" (${i("stepFrequency")})`),e.length>0)throw new Le(e)}function Fi(d,t,e={...d},n=!1){Object.assign(e,d);for(let i of Ma){let s=d[i];s!==null&&(e[i]=s*t)}if(n){for(let i of[...wa,...Aa])e[i]=d[i]*t;for(let i of Ta)e[i]=d[i]/t}return e}function zr(d={}){return Ci(d),{...Pe,...d}}function yt(){return{target:0,value:0,velocity:0}}function Vt(d){d.value=d.target,d.velocity=0}function bt(d,t,e,n){if(!(n>0))return;let i=Math.max(Math.ceil(n*120-1e-9),Math.ceil(n*t/.5)),s=n/i;for(let r=0;r<i;r++)d.velocity+=(t*t*(d.target-d.value)-2*e*t*d.velocity)*s,d.value+=d.velocity*s}var Di=new m,Bp=new m,zp=new F,rn=[];function on(d){d.updateWorldMatrix(!1,!1)}function _t(d,t){rn.length=0;let e=t;for(;e&&e!==d;)rn.push(e),e=e.parent;if(!e){rn.length=0,t.updateWorldMatrix(!0,!1);return}for(let n=rn.length-1;n>=0;n--)rn[n].updateWorldMatrix(!1,!1);rn.length=0}function Ct(d){d.updateWorldMatrix(!1,!0)}function K(d,t){return t.setFromMatrixPosition(d.matrixWorld)}function ot(d,t){return d.matrixWorld.decompose(Di,t,Bp),t}function At(d,t){d.parent?d.quaternion.copy(ot(d.parent,zp).invert().multiply(t)):d.quaternion.copy(t),on(d)}function Vr(d,t){Di.copy(t),d.parent&&d.parent.worldToLocal(Di),d.position.copy(Di),on(d)}var Vp=Math.PI/180,kp={thumb:[0,12,18],index:[15,25,15],middle:[18,30,18],ring:[22,34,20],pinky:[26,38,22]},Hp=.6,Ea=.3,Gp=.8,Wp=.85,Oi=class{fingers=[];hand;q=new F;qWorld=new F;qParent=new F;constructor(t,e,n){this.hand=t,t.updateWorldMatrix(!0,!0);let i=h=>h.getWorldPosition(new m),s=i(t),r=["index","middle","ring","pinky"].filter(h=>e[h]).map(h=>i(e[h][0]));if(r.length<2)return;let o=e.middle?i(e.middle[0]).sub(s):r.reduce((h,u)=>h.add(u),new m).divideScalar(r.length).sub(s);o.normalize();let a=r[0].clone().sub(r[r.length-1]),l=n>0?new m().crossVectors(a,o):new m().crossVectors(o,a);l.normalize();let c=e.middle?this.direction(e.middle,0,new m):o.clone();for(let h of["thumb","index","middle","ring","pinky"]){let u=e[h];if(!u)continue;let p=u.map((b,_)=>{let S=b.getWorldQuaternion(new F).invert(),v=this.direction(u,_,new m),M=new m().crossVectors(v,l);return M.lengthSq()<1e-10&&M.crossVectors(v,a),{bone:b,rest:b.quaternion.clone(),flexAxis:M.normalize().applyQuaternion(S)}}),f=u[0],g=f.getWorldQuaternion(new F).invert(),x=this.direction(u,0,new m),y=new F;if(h==="thumb"){let b=e.index?i(e.index[Math.min(1,e.index.length-1)]).sub(i(f)).normalize():null;if(b){let _=new m().crossVectors(x,b);_.lengthSq()>1e-10&&y.setFromAxisAngle(_.normalize().applyQuaternion(g),x.angleTo(b)*Ea)}}else if(h!=="middle"){let b=Math.atan2(new m().crossVectors(c,x).dot(l),c.dot(x));y.setFromAxisAngle(l.clone().applyQuaternion(g),-b*Hp)}this.fingers.push({name:h,phalanges:p,base:y})}}get active(){return this.fingers.length>0}resetPose(){for(let t of this.fingers)for(let e of t.phalanges)e.bone.quaternion.copy(e.rest)}pose(t){let e=Math.min(t,1),n=Math.min(e+Math.max(t-1,0)*Gp,Wp/Ea);for(let i of this.fingers){let s=kp[i.name];i.phalanges.forEach((r,o)=>{r.bone.quaternion.copy(r.rest),o===0&&r.bone.quaternion.multiply(this.q.identity().slerp(i.base,i.name==="thumb"?n:e));let a=(s[Math.min(o,s.length-1)]??0)*Vp*t;a!==0&&r.bone.quaternion.multiply(this.q.setFromAxisAngle(r.flexAxis,a))})}}sway(t,e){if(e!==0){this.q.setFromAxisAngle(t,e);for(let n of this.fingers){let i=n.phalanges[0].bone;_t(this.hand,i),ot(i,this.qWorld).premultiply(this.q),i.quaternion.copy(ot(i.parent,this.qParent).invert().multiply(this.qWorld))}}}direction(t,e,n){let i=t[e].getWorldPosition(new m),s=t[e+1]??t[e].children[0];return s?n.copy(s.getWorldPosition(new m)).sub(i).normalize():e>0?this.direction(t,e-1,n):n.set(0,1,0).applyQuaternion(t[e].getWorldQuaternion(new F)).normalize()}};var Rn=1e-8,Ce=class{a=new m;b=new m;c=new m;dir=new m;poleDir=new m;bDesired=new m;cDesired=new m;curDir=new m;curHinge=new m;curBinormal=new m;newDir=new m;newHinge=new m;newBinormal=new m;v1=new m;v2=new m;m0=new j;m1=new j;q=new F;qWorld=new F;qEnd=new F;solve(t){let{rootBone:e,middleBone:n,endBone:i,target:s,poleTarget:r}=t,o=t.preserveEndRotation??!0,{a,b:l,c,dir:h,poleDir:u,bDesired:p,cDesired:f}=this;e.updateWorldMatrix(!0,!1),_t(e,n),_t(n,i),K(e,a),K(n,l),K(i,c),o&&ot(i,this.qEnd);let g=a.distanceTo(l),x=l.distanceTo(c),y=g+x,b=Math.abs(g-x);h.subVectors(s,a);let _=h.length(),S=_<=y&&_>=b;_>Rn?h.divideScalar(_):h.subVectors(c,a).normalize();let v=Ra(_,b+y*1e-4,y*(1-1e-4));kr(h,u.subVectors(r,a),this.v1.subVectors(l,a));let M=Ra((g*g+v*v-x*x)/(2*g*v),-1,1),T=Math.sqrt(1-M*M);p.copy(a).addScaledVector(h,g*M).addScaledVector(u,g*T),f.copy(a).addScaledVector(h,v);let{curDir:A,curHinge:I,curBinormal:w,newDir:P,newHinge:D,newBinormal:L,v1:C,v2:N}=this;return A.subVectors(l,a).normalize(),ot(e,this.qWorld),t.hingeAxis?I.copy(t.hingeAxis).applyQuaternion(this.qWorld):(C.subVectors(c,a),C.lengthSq()<Rn&&C.copy(A),C.normalize(),kr(C,N.subVectors(r,a),A),I.crossVectors(C,N)),qp(I,A),w.crossVectors(A,I),P.subVectors(p,a).normalize(),D.crossVectors(h,u).normalize(),L.crossVectors(P,D),this.m0.makeBasis(A,I,w).transpose(),this.m1.makeBasis(P,D,L).multiply(this.m0),this.q.setFromRotationMatrix(this.m1),At(e,this.qWorld.premultiply(this.q)),_t(e,n),_t(n,i),K(n,l),K(i,c),C.subVectors(c,l).normalize(),N.subVectors(f,l).normalize(),this.q.setFromUnitVectors(C,N),ot(n,this.qWorld),At(n,this.qWorld.premultiply(this.q)),_t(n,i),o&&At(i,this.qEnd),Ct(i),K(i,c),{reachable:S,error:c.distanceTo(s)}}};function Ra(d,t,e){return Math.min(Math.max(d,t),e)}function kr(d,t,e){return t.addScaledVector(d,-t.dot(d)),t.lengthSq()>Rn||(t.copy(e).addScaledVector(d,-e.dot(d)),t.lengthSq()>Rn)?t.normalize():(t.set(1,0,0),Math.abs(d.x)>.9&&t.set(0,1,0),t.addScaledVector(d,-t.dot(d)).normalize())}function qp(d,t){d.addScaledVector(t,-d.dot(t)),d.lengthSq()<Rn?kr(t,d.set(0,0,0),new m(0,0,1)):d.normalize()}function Ui(){return{point:new m,normal:new m(0,0,1),distance:0}}var In=class{targets;raycaster=new Ne;normalMatrix=new X;constructor(t){this.targets=t}cast(t,e,n,i){this.raycaster.set(t,e),this.raycaster.near=0,this.raycaster.far=n;let s=this.raycaster.intersectObjects(this.targets,!0)[0];if(!s)return!1;i.point.copy(s.point),i.distance=s.distance,i.object=s.object;let r=s.normal??s.face?.normal;return r?(this.normalMatrix.getNormalMatrix(s.object.matrixWorld),i.normal.copy(r).applyMatrix3(this.normalMatrix).normalize(),i.normal.dot(e)>0&&i.normal.negate()):i.normal.copy(e).negate(),!0}};var Rt=new m(0,1,0),Xp=Math.PI/180,Xa=.2,Ia=.3,Yp=[0,25,50,75].map(d=>d*Xp),Jp=.08,Kp=.5,jp=[.3,.45,.6],$p=[0,.25],Zp=.75,Qp=.2,tf=.45,Ya=.92,ef=.99,Bi=.93,nf=.25,Na=.15,Hr=.1,sf=2,rf=.6,of=1.5,Pa=.1,La=.97,Ca=.15,Fa=.55,af=.6,lf=.1,an=.2,Gr=1,cf=1.5,hf=.03,uf=.3,Da=.5,zi=.03,df=.25,Oa=.7,Ua=1,Ba=.15,pf=.03,ff=.1,za=.05,Va=.4,mf=.12,gf=100,ka=12,xf=.4,yf=.5,bf=.8,_f=.2,Ha=.5,Hi=class{auto=!0;slide=!0;touched=[];config;hands={};ik=new Ce;cooldown=0;scanTimer=0;recent=new Map;seenNow=new Set;forgetOnMove=new Set;lastPoint=new m;hasLastPoint=!1;hit=Ui();probeHit=Ui();probeOrigin=new m;probeDir=new m;probePoint=new m;probeNormal=new m;probeAlong=new m;shoulder=new m;predicted=new m;later=new m;slideTangent=new m;dt=0;origin=new m;lowOrigin=new m;dir=new m;out=new m;candidate={point:new m,normal:new m,object:void 0,side:"right",score:1/0};a=new m;b=new m;c=new m;target=new m;pole=new m;elbow=new m;swingWrist=new m;q=new F;contactPole=new m;contactWrist=new m;contactLocal=new F;qFollow=new F;e1=new m;e2=new m;fingerTry=new m;wristTry=new m;rotationTry=new F;swingLocal=new F;qInverse=new F;axisLocal=new m;shoulderNow=new m;swingBend=new m;bendNow=new m;axisFrom=new m;axisTo=new m;qTransport=new F;bendContact=new m;hingeA=new m;hingeB=new m;hingeC=new m;hingeAxis=new m;hingeQ=new F;upperRest=new F;forearmRest=new F;forward=new m(0,0,1);velocity=new m;center=new m;turnRate=0;predictBody=void 0;still=!1;scanForward=new m;surfaceDetector=null;aheadMove=new m;aheadOffset=new m;finger=new m;lift=new m;palm=new m;across=new m;localAcross=new m;m0=new j;m1=new j;constructor(t,e){this.config=e,t.root.updateWorldMatrix(!0,!0);let n=(i,s,r)=>{s&&(this.hands[i]=vf(i,s,r))};n("left",t.leftArm,-1),n("right",t.rightArm,1)}phase(t){return this.hands[t]?.phase??"none"}weight(t){return this.hands[t]?.weight??0}reset(){for(let t of Object.values(this.hands))t.phase="none",t.weight=0,t.braced=!1;this.cooldown=0,this.scanTimer=0,this.recent.clear(),this.forgetOnMove.clear(),this.hasLastPoint=!1,this.touched.length=0}shift(t){for(let e of Object.values(this.hands))e.point.add(t),e.wrist.add(t),e.anchor.add(t);this.lastPoint.add(t)}touch(t,e,n,i={}){let s=i.side??this.sideOf(t,e.forward),r=this.hands[s];if(!r||!e.allowed)return!1;let o=this.c;return i.normal?o.copy(i.normal).normalize():this.estimateNormal(r,t,n,o),this.predictShoulder(r,this.predicted),this.contactPose(r,t,o,this.predicted,this.a,this.q),this.a.distanceTo(this.predicted)>this.config.touchMaxReach*r.armLength?!1:(this.begin(r,t,o,i.hold??!1,void 0,i.slide??this.slide),!0)}release(t){for(let e of Object.values(this.hands))t&&e.side!==t||(e.phase==="reach"||e.phase==="contact")&&this.startRelease(e)}brace(t,e,n,i,s){let r=this.hands[t];if(r){if(!(s>0)){r.braced&&(r.braced=!1,r.phase="none",r.weight=0,r.hasActual=!1);return}r.braced||(r.braced=!0,r.phase="contact",r.hold=!0,r.slide=!1,r.time=0,r.bulgeSet=!1,r.pathSet=!1),r.point.copy(e),r.normal.copy(n).normalize(),this.finger.copy(i).addScaledVector(r.normal,-i.dot(r.normal)).normalize(),K(r.bones.upperArm,this.shoulder),this.contactPose(r,r.point,r.normal,this.shoulder,r.wrist,r.rotation,this.finger),r.weight=Math.min(s,1)}}update(t,e){if(this.touched.length=0,this.forward.copy(t.forward),this.velocity.copy(t.velocity).setY(t.climb),this.turnRate=t.turnRate??0,this.predictBody=t.predict,this.still=t.still,!t.still&&this.forgetOnMove.size>0){for(let s of this.forgetOnMove)this.recent.delete(s);this.forgetOnMove.clear()}t.position&&this.center.copy(t.position);let n=this.config,i=t.dt;this.dt=i,this.cooldown=Math.max(this.cooldown-i,0);for(let s of Object.values(this.hands)){if(s.phase==="none"||s.braced)continue;s.time+=i,K(s.bones.upperArm,this.shoulder),s.phase==="reach"&&this.shoulderAtContact(s,this.shoulder);let r=s.wrist.distanceTo(this.shoulder)/s.armLength;if(!t.allowed&&s.phase!=="release"&&this.startRelease(s),s.phase==="reach"){let o=Math.min(s.time/n.touchReachTime,1);if(s.weight=s.from+(1-s.from)*qa(o),o>.5&&r>1)this.startRelease(s);else if(o>=1&&r>Bi)this.startRelease(s);else if(o>=1){s.phase="contact",s.time=0,s.weight=1,s.slideNormal.copy(s.normal),this.origin.copy(s.point).addScaledVector(s.normal,an*s.armLength);let a=e!==null&&e.cast(this.origin,this.b.copy(s.normal).negate(),2*an*s.armLength,this.hit);s.slideRawNormal.copy(a?this.hit.normal:s.normal),this.touched.push({side:s.side,point:s.point})}}else if(s.phase==="contact"){let o=s.slide&&e!==null&&!t.still;if(o&&!this.slideAlong(s,t,e,i))this.startRelease(s);else{o||(s.slideSpeed=0);let a=this.a.subVectors(s.point,this.shoulder).dot(t.forward)<-Na*s.armLength,l=!s.hold&&s.time>=n.touchHoldTime&&(t.still||a),c=o&&(!a||s.time<n.touchHoldTime);(l||r>(c?La:Bi))&&this.startRelease(s)}}if(s.phase==="release"){let o=Math.min(s.time/n.touchReleaseTime,1);this.a.lerpVectors(s.releaseVelocity,this.velocity,ki(o/Va)),s.anchor.addScaledVector(this.a,i),s.weight=s.from*(1-qa(o)),o>=1&&(s.phase="none",s.weight=0,s.hasActual=!1,s.hold||(this.cooldown=n.touchCooldown))}}this.auto&&e&&(this.scanTimer-=i,this.scanTimer<=0&&(this.scanTimer=Hr,this.scan(t,e)))}apply(){for(let t of Object.values(this.hands)){if(t.phase==="none"||t.weight<=0)continue;let{upperArm:e,forearm:n,hand:i}=t.bones,s=t.weight;K(e,this.shoulder),K(n,this.elbow),K(i,this.swingWrist);let r=this.elbowHinge(t),o=t.phase==="release"?t.anchor:t.wrist,a=this.a.subVectors(o,this.swingWrist),l=a.length();!t.bulgeSet&&l>1e-6&&(t.bulge.lerpVectors(this.swingWrist,o,.5).sub(this.shoulder),t.bulge.addScaledVector(a,-t.bulge.dot(a)/(l*l)),t.bulge.lengthSq()>1e-10?t.bulge.normalize():t.bulge.set(0,0,0),t.bulgeSet=!0),this.target.lerpVectors(this.swingWrist,o,s).addScaledVector(t.bulge,mf*l*Math.sin(Math.PI*s));let c=Vi(this.swingBend.subVectors(this.elbow,this.shoulder),this.c.subVectors(this.swingWrist,this.shoulder));if(t.phase==="reach"){let y=this.softened(t,t.wrist,this.contactWrist),b=this.c.subVectors(y,this.shoulder),_=this.contactBend(t,b,this.transport(c,this.swingWrist,this.shoulder,b,this.bendNow),this.pole),S=this.contactPole.copy(this.shoulder).addScaledVector(b,.5).addScaledVector(_,t.armLength);this.upperRest.copy(e.quaternion),this.forearmRest.copy(n.quaternion),this.ik.solve({rootBone:e,middleBone:n,endBone:i,target:y,poleTarget:S,preserveEndRotation:!1,hingeAxis:r}),ot(i.parent,this.contactLocal).invert().multiply(t.rotation),e.quaternion.copy(this.upperRest),n.quaternion.copy(this.forearmRest)}let h=this.c.subVectors(this.target,this.shoulder),u=h.length(),p=this.a.subVectors(this.swingWrist,this.shoulder).length(),f=t.phase==="reach"?Ya:t.slide?La:Bi;u>1e-9&&h.multiplyScalar(Wa(u,p,s,t.armLength,f)/u),this.target.copy(this.shoulder).add(h);let g=this.transport(c,this.swingWrist,this.shoulder,h,this.bendNow),x=this.contactBend(t,h,g,this.bendContact);if(this.pole.lerpVectors(g,x,s),this.pole.lengthSq()<1e-8&&this.pole.copy(x),this.pole.normalize().multiplyScalar(t.armLength).add(this.shoulder).addScaledVector(h,.5),this.ik.solve({rootBone:e,middleBone:n,endBone:i,target:this.target,poleTarget:this.pole,preserveEndRotation:!1,hingeAxis:r}),t.phase!=="reach"){let y=ot(i.parent,this.q);if(this.contactLocal.copy(y).invert().multiply(t.rotation),t.phase==="release"){t.releaseLocalSet||(t.releaseLocal.copy(this.contactLocal),t.releaseLocalSet=!0);let b=ki(t.time/(Va*this.config.touchReleaseTime));this.qFollow.copy(y).multiply(t.releaseLocal),this.qFollow.slerpQuaternions(t.rotation,this.qFollow,b),this.contactLocal.copy(y).invert().multiply(this.qFollow)}}t.pathSet||(t.swingQ.copy(i.quaternion),t.contactQ.copy(this.contactLocal),t.pathSign=t.swingQ.dot(t.contactQ)<0?-1:1,t.pathSet=!0),Ga(t.swingQ,i.quaternion),Ga(t.contactQ,this.contactLocal),i.quaternion.copy(t.swingQ),Sf(i.quaternion,t.contactQ,s,t.pathSign),Ct(e),K(i,this.a),t.hasActual&&this.dt>0?(this.b.subVectors(this.a,t.actualWrist).divideScalar(this.dt),t.actualVelocity.lerp(this.b,1-Math.exp(-this.dt/pf))):t.actualVelocity.set(0,0,0),t.actualWrist.copy(this.a),t.hasActual=!0}}scan(t,e){let n=this.scanForward.copy(t.forward).applyAxisAngle(Rt,this.turnAhead(this.config.touchReachTime)),i=this.candidate;i.score=1/0,this.seenNow.clear();let s=()=>{let o=this.hit.object;return o===void 0||!this.recent.has(o)?!1:(this.seenNow.add(o),!0)};for(let o of Object.values(this.hands)){let a=o.armLength;this.predictShoulder(o,this.predicted),this.outward(o,n,this.out);let l=(c,h=0)=>{if(s()||o.phase!=="none"||!t.still&&c.dot(n)<-rf||this.hit.object===void 0&&this.hasLastPoint&&this.hit.point.distanceTo(this.lastPoint)<2*a)return!1;this.contactPose(o,this.hit.point,c,this.predicted,this.a,this.q);let u=this.a.distanceTo(this.predicted)/a;if(u<tf)return!0;if(u>this.config.touchMaxReach||(this.ahead(this.predicted,Math.min(this.config.touchHoldTime,nf),this.later),this.a.distanceTo(this.later)/a>Bi))return!1;let p=this.b.subVectors(this.hit.point,this.predicted).dot(n)/a;if(this.curves()&&p<-Na)return!1;let f=Math.abs(u-Zp)+.5*Math.abs(p-Qp);return f<i.score&&(t.still||!this.slide||this.smoothAhead(this.hit.point,this.hit.normal,n,a,e,h))&&(i.score=f,i.point.copy(this.hit.point),i.normal.copy(c),i.object=this.hit.object,i.side=o.side),!1};this.origin.copy(this.predicted).addScaledVector(Rt,-Ia*a);for(let c of Yp){if(this.dir.copy(this.out).multiplyScalar(Math.cos(c)).addScaledVector(n,Math.sin(c)),!e.cast(this.origin,this.dir,this.config.touchMaxReach*a,this.hit))continue;Math.abs(this.hit.normal.y)<.7&&this.hit.normal.dot(this.dir)<-.3&&this.wideEnough(this.origin,this.dir,this.config.touchMaxReach*a,a,e)?l(this.hit.normal)&&(this.lowOrigin.copy(this.origin).addScaledVector(Rt,-(Fa-Ia)*a),e.cast(this.lowOrigin,this.dir,this.config.touchMaxReach*a,this.hit)&&Math.abs(this.hit.normal.y)<.7&&this.hit.normal.dot(this.dir)<-.3&&this.wideEnough(this.lowOrigin,this.dir,this.config.touchMaxReach*a,a,e)&&l(this.hit.normal)):s()}for(let c of jp)for(let h of $p)this.origin.copy(this.predicted).addScaledVector(this.out,c*a).addScaledVector(n,h*a),e.cast(this.origin,this.b.set(0,-1,0),a,this.hit)&&(this.hit.normal.y>.8&&this.hit.distance>.2*a?l(this.c.set(0,1,0),Kp):s())}for(let[o,a]of this.recent)this.seenNow.has(o)?this.recent.set(o,0):a+Hr>sf?this.recent.delete(o):this.recent.set(o,a+Hr);if(this.cooldown>0||!t.allowed||i.score===1/0)return;let r=this.hands[i.side];this.begin(r,i.point,i.normal,!1,i.object),i.object!==void 0&&this.recent.set(i.object,0),this.lastPoint.copy(i.point),this.hasLastPoint=!0}begin(t,e,n,i,s,r=this.slide){t.point.copy(e),t.normal.copy(n),t.hold=i,t.slide=r,t.slideSpeed=0,t.slideDistance=0,t.slideVelocity.set(0,0,0),t.curvePointSet=!1,t.curveSpeed=0,t.object=s,t.from=t.weight,t.time=0,t.phase="reach",t.bulgeSet=!1,t.pathSet=!1,this.chooseHandPose(t,this.shoulderAtContact(t,this.predicted))}chooseHandPose(t,e){let{upperArm:n,forearm:i,hand:s}=t.bones,r=t.normal,o=this.e1.copy(Rt).addScaledVector(r,-r.y);o.lengthSq()<1e-6&&o.copy(this.forward).addScaledVector(r,-this.forward.dot(r)),o.normalize();let a=this.e2.crossVectors(r,o).normalize();this.upperRest.copy(n.quaternion),this.forearmRest.copy(i.quaternion),this.swingLocal.copy(s.quaternion),this.axisLocal.copy(s.position).normalize().applyQuaternion(this.qInverse.copy(this.swingLocal).invert());let l=K(n,this.shoulderNow);this.outward(t,this.forward,this.out);let c=this.elbowHinge(t),h=Vi(K(i,this.swingBend).sub(l),K(s,this.swingWrist).sub(l));this.swingWrist.add(l);let u=1/0;for(let p=0;p<ka;p++){let f=2*Math.PI*p/ka;this.fingerTry.copy(o).multiplyScalar(Math.cos(f)).addScaledVector(a,Math.sin(f)),this.contactPose(t,t.point,r,e,this.wristTry,this.rotationTry,this.fingerTry),this.target.copy(this.wristTry).sub(e).add(l);let g=this.c.subVectors(this.target,l),x=this.contactBend(t,g,this.transport(h,this.swingWrist,l,g,this.bendNow),this.pole);this.contactPole.copy(l).addScaledVector(this.c,.5).addScaledVector(x,t.armLength),n.quaternion.copy(this.upperRest),i.quaternion.copy(this.forearmRest),this.ik.solve({rootBone:n,middleBone:i,endBone:s,target:this.target,poleTarget:this.contactPole,preserveEndRotation:!1,hingeAxis:c});let y=ot(s.parent,this.q).invert().multiply(this.rotationTry).premultiply(this.qInverse);y.w<0&&y.set(-y.x,-y.y,-y.z,-y.w);let b=y.x*this.axisLocal.x+y.y*this.axisLocal.y+y.z*this.axisLocal.z,_=2*Math.atan2(b,y.w),S=Math.hypot(b,y.w),v=(y.w*y.w+b*b)/S,M=2*Math.acos(Math.min(1,Math.abs(v))),T=Math.max(this.wristTry.distanceTo(e)/t.armLength-this.config.touchMaxReach,0),A=_*_+M*M+(T>0?gf+T:0);A<u&&(u=A,t.wrist.copy(this.wristTry),t.rotation.copy(this.rotationTry))}n.quaternion.copy(this.upperRest),i.quaternion.copy(this.forearmRest),Ct(n)}slideAlong(t,e,n,i){let s=t.armLength;this.surfaceDetector=n;let r=t.slideNormal,o=this.slideTangent.copy(e.forward).addScaledVector(r,-e.forward.dot(r));if(o.lengthSq()<1e-4)return!0;if(o.normalize(),this.origin.copy(t.point).addScaledVector(r,zi*s),n.cast(this.origin,o,df*s,this.hit)&&this.hit.normal.dot(o)<-Oa)return this.rough(t);let a=2*Math.PI*of,l,c;if(this.curves()&&this.surfaceBeside(t,e,r,i)?(l=this.a.subVectors(t.curvePoint,t.point).dot(o),c=t.curveSpeed*ki(t.time/Ca)):(l=this.a.copy(this.shoulder).addScaledVector(e.forward,Pa*s).sub(t.point).dot(o),c=(e.velocity.x*o.x+e.velocity.z*o.z)*ki(t.time/Ca)),t.slideSpeed=Math.max(t.slideSpeed+(a*a*l+2*a*(c-t.slideSpeed))*i,0),this.origin.copy(t.point).addScaledVector(o,t.slideSpeed*i).addScaledVector(r,an*s),Math.abs(r.y)<.7&&t.slideDistance>lf*s){let g=this.shoulder.y-Fa*s-t.point.y;this.origin.y+=g*(1-Math.exp(-i/af))}if(!n.cast(this.origin,this.b.copy(r).negate(),2*an*s,this.hit)||this.hit.normal.dot(t.slideRawNormal)<Da)return!1;if(Math.abs(this.a.subVectors(this.hit.point,t.point).dot(t.slideRawNormal))>zi*s)return this.rough(t);let h=this.hit.point.distanceTo(t.point),u=this.curves()?Math.max(cf*h/this.config.touchCurveRadius,h/s*Gr):h/s*Gr;if(h>.001*s&&this.hit.normal.angleTo(t.slideRawNormal)>u)return t.slide=!1,t.slideSpeed=0,t.slideVelocity.set(0,0,0),!0;t.slideRawNormal.copy(this.hit.normal);let p=1-Math.exp(-i/(this.curves()?hf:ff));this.b.copy(r).lerp(this.hit.normal,p).normalize(),t.rotation.premultiply(this.q.setFromUnitVectors(r,this.b)),r.copy(this.b),t.normal.copy(r),this.c.subVectors(this.hit.point,t.point).divideScalar(Math.max(i,1e-6)),t.slideVelocity.lerp(this.c,1-Math.exp(-i/za)),t.slideDistance+=this.hit.point.distanceTo(t.point),t.point.copy(this.hit.point);let f=this.finger.copy(t.fingerLocal).applyQuaternion(t.rotation);return t.wrist.copy(t.point).addScaledVector(r,t.palmThickness).addScaledVector(f,-t.palmLength),!0}surfaceBeside(t,e,n,i){let s=t.armLength;if(this.origin.copy(this.shoulder).addScaledVector(e.forward,Pa*s),this.origin.y=t.point.y,!this.surfaceDetector||!this.surfaceDetector.cast(this.origin,this.b.copy(n).negate(),s,this.hit))return!1;if(t.curvePointSet&&i>0){let r=this.c.subVectors(this.hit.point,t.curvePoint).dot(this.slideTangent)/i;t.curveSpeed+=(Math.max(r,0)-t.curveSpeed)*(1-Math.exp(-i/za))}return t.curvePoint.copy(this.hit.point),t.curvePointSet=!0,!0}rough(t){return t.object!==void 0&&this.recent.delete(t.object),!1}wideEnough(t,e,n,i,s){let r=this.probeAlong.crossVectors(e,Rt).normalize();for(let o of[Rt,r])for(let a of[-1,1])if(this.probeOrigin.copy(t).addScaledVector(o,a*Jp*i),!s.cast(this.probeOrigin,e,n,this.probeHit)||Math.abs(this.probeHit.normal.y)>=.7)return!1;return!0}smoothAhead(t,e,n,i,s,r=0){let o=this.probeAlong.copy(n).addScaledVector(e,-n.dot(e));if(o.lengthSq()<1e-4)return!0;o.normalize();let a=this.probeHit;if(this.probeOrigin.copy(t).addScaledVector(e,zi*i),s.cast(this.probeOrigin,o,Ua*i,a)&&a.normal.dot(o)<-Oa)return!1;let l=this.probePoint.copy(t),c=this.probeNormal.copy(e),h=Ba*i;for(let u=h;u<=Ua*i+1e-9;u+=h){if(this.probeOrigin.copy(l).addScaledVector(o,h).addScaledVector(c,an*i),!s.cast(this.probeOrigin,this.probeDir.copy(c).negate(),2*an*i,a)||a.normal.dot(c)<Da)return u-h>=r*i-1e-9;if(a.normal.angleTo(c)>Ba*Gr)return!0;if(Math.abs(this.probeDir.subVectors(a.point,l).dot(c))>zi*i)return!1;l.copy(a.point),c.copy(a.normal)}return!0}startRelease(t){t.object!==void 0&&(this.still?this.forgetOnMove.add(t.object):this.curves()&&this.recent.delete(t.object)),t.curvePointSet=!1,t.phase="release",t.releaseLocalSet=!1,t.anchor.copy(t.hasActual?t.actualWrist:t.wrist),t.releaseVelocity.copy(t.hasActual?t.actualVelocity:t.slideVelocity),t.slideVelocity.set(0,0,0),t.slideSpeed=0,t.bulgeSet=!1,t.pathSet=!1,t.from=t.weight,t.time=0}contactPose(t,e,n,i,s,r,o){let a=this.finger;if(o)a.copy(o);else{a.subVectors(e,i).normalize(),a.addScaledVector(n,-a.dot(n));let u=this.lift.copy(Rt).addScaledVector(n,-n.y);a.addScaledVector(u,xf),a.lengthSq()<1e-6&&a.copy(u).addScaledVector(n,-u.dot(n)),a.lengthSq()<1e-6&&a.set(n.y,-n.x,0).addScaledVector(n,-a.dot(n)),a.normalize()}s.copy(e).addScaledVector(n,t.palmThickness).addScaledVector(a,-t.palmLength);let l=this.palm.copy(n).negate(),c=this.across.crossVectors(a,l);this.m1.makeBasis(a,l,c);let h=this.localAcross.crossVectors(t.fingerLocal,t.palmLocal);this.m0.makeBasis(t.fingerLocal,t.palmLocal,h).transpose(),r.setFromRotationMatrix(this.m1.multiply(this.m0))}estimateNormal(t,e,n,i){K(t.bones.upperArm,this.shoulder);let s=this.a.subVectors(e,this.shoulder),r=s.length();if(n&&r>1e-6&&(s.divideScalar(r),n.cast(this.shoulder,s,r+.1*t.armLength,this.hit)&&this.hit.point.distanceTo(e)<.1*t.armLength)){i.copy(this.hit.normal);return}i.subVectors(this.shoulder,e).setY(0),i.lengthSq()<1e-10&&i.set(0,1,0),i.normalize()}shoulderAtContact(t,e){return K(t.bones.upperArm,e),this.ahead(e,Math.max(this.config.touchReachTime-t.time,0),e)}predictShoulder(t,e){return K(t.bones.upperArm,e),this.ahead(e,this.config.touchReachTime,e)}curves(){return this.config.touchCurveRadius>0}ahead(t,e,n){if(e<=0)return n.copy(t);let i=t.y+this.velocity.y*e;if(!this.predictBody)return n.copy(t).addScaledVector(this.velocity,e);let s=this.predictBody(e,this.aheadMove);if(this.circling()){let r=this.aheadMove.length(),o=Math.hypot(this.velocity.x,this.velocity.z);o>1e-6?this.aheadMove.set(this.velocity.x/o,0,this.velocity.z/o):this.aheadMove.copy(this.forward).setY(0).normalize();let a=this.turnRate,l=8;this.aheadOffset.subVectors(t,this.center).applyAxisAngle(Rt,a*e),n.copy(this.center);for(let c=0;c<l;c++)this.aheadMove.applyAxisAngle(Rt,a*e/l/2),n.addScaledVector(this.aheadMove,r/l),this.aheadMove.applyAxisAngle(Rt,a*e/l/2);return n.add(this.aheadOffset).setY(i)}return this.aheadOffset.subVectors(t,this.center).applyAxisAngle(Rt,s),n.copy(this.center).add(this.aheadMove).add(this.aheadOffset).setY(i)}turnAhead(t){return this.circling()?this.turnRate*t:this.predictBody?this.predictBody(t,this.aheadMove):0}circling(){return this.curves()&&Math.abs(this.turnRate)>uf}sideOf(t,e){let n=this.a.crossVectors(e,Rt),i=this.hands.right??this.hands.left;if(!i)return"right";K(i.bones.upperArm,this.b);let s=this.hands.left&&this.hands.right?K(this.hands.left.bones.upperArm,this.c).add(this.b).multiplyScalar(.5):this.b;return this.a.subVectors(t,s).dot(n)>=0?this.hands.right?"right":"left":this.hands.left?"left":"right"}elbowHinge(t){let{upperArm:e,forearm:n,hand:i}=t.bones;K(e,this.hingeA);let s=K(n,this.hingeB).sub(this.hingeA),r=K(i,this.hingeC).sub(this.hingeA),o=this.hingeAxis.crossVectors(r,s);if(!(o.lengthSq()<1e-6*s.lengthSq()*r.lengthSq()))return o.normalize().applyQuaternion(ot(e,this.hingeQ).invert())}contactBend(t,e,n,i){this.outward(t,this.forward,this.out),i.copy(this.forward).multiplyScalar(-yf).addScaledVector(Rt,-bf).addScaledVector(this.out,_f);let s=Math.max(e.lengthSq(),1e-12);return i.addScaledVector(e,-i.dot(e)/s),i.addScaledVector(n,Ha).addScaledVector(e,-Ha*n.dot(e)/s),i.lengthSq()<1e-10?Vi(i.copy(n),e):i.normalize()}softened(t,e,n){let i=this.a.subVectors(e,this.shoulder).length();return i<1e-9?n.copy(e):n.copy(this.shoulder).addScaledVector(this.a,Wa(i,0,1,t.armLength)/i)}transport(t,e,n,i,s){return this.axisFrom.subVectors(e,n).normalize(),this.axisTo.copy(i).normalize(),Vi(s.copy(t).applyQuaternion(this.qTransport.setFromUnitVectors(this.axisFrom,this.axisTo)),i)}outward(t,e,n){return n.crossVectors(e,Rt).normalize().multiplyScalar(t.sign)}};function vf(d,t,e){let n=f=>f.getWorldPosition(new m),i=n(t.upperArm),s=n(t.forearm),r=n(t.hand),o=i.distanceTo(s)+s.distanceTo(r),a=t.fingers??{},l=["index","middle","ring","pinky"].filter(f=>a[f]?.length).map(f=>n(a[f][0])),c,h,u;if(l.length>=2){c=(a.middle?.length?n(a.middle[0]):l.reduce((x,y)=>x.add(y),new m).divideScalar(l.length)).clone().sub(r),u=c.length(),c.normalize();let g=l[0].clone().sub(l[l.length-1]);h=e>0?new m().crossVectors(g,c):new m().crossVectors(c,g)}else c=r.clone().sub(s).normalize(),u=.17*o,h=new m(0,-1,0).addScaledVector(c,c.y);h.addScaledVector(c,-h.dot(c)).normalize();let p=t.hand.getWorldQuaternion(new F).invert();return{side:d,sign:e,bones:t,armLength:o,palmLength:.55*u,palmThickness:.025*o,fingerLocal:c.applyQuaternion(p),palmLocal:h.applyQuaternion(p),phase:"none",weight:0,braced:!1,from:0,time:0,hold:!1,slide:!1,slideSpeed:0,slideDistance:0,slideVelocity:new m,slideNormal:new m,slideRawNormal:new m,curvePoint:new m,curvePointSet:!1,curveSpeed:0,releaseVelocity:new m,actualWrist:new m,actualVelocity:new m,hasActual:!1,object:void 0,point:new m,normal:new m,wrist:new m,rotation:new F,releaseLocal:new F,releaseLocalSet:!1,anchor:new m,pathSign:1,pathSet:!1,swingQ:new F,contactQ:new F,bulge:new m,bulgeSet:!1}}function Ga(d,t){let e=d.dot(t)<0?-1:1;d.set(t.x*e,t.y*e,t.z*e,t.w*e)}function Sf(d,t,e,n){let i=t.x*n,s=t.y*n,r=t.z*n,o=t.w*n,a=d.x*i+d.y*s+d.z*r+d.w*o,l,c;if(Math.abs(a)>1-1e-6)l=1-e,c=e;else{let h=Math.acos(a),u=Math.sin(h);l=Math.sin((1-e)*h)/u,c=Math.sin(e*h)/u}d.set(d.x*l+i*c,d.y*l+s*c,d.z*l+r*c,d.w*l+o*c).normalize()}function Wa(d,t,e,n,i=Ya){let s=Math.max(ef*n,t),r=Math.min(t,s)+(i*n-Math.min(t,s))*e;if(d<=r)return d;let o=s-r;return o<1e-9?r:r+o*Math.tanh((d-r)/o)}function Vi(d,t){let e=t.lengthSq();return e<1e-12||(d.addScaledVector(t,-d.dot(t)/e),d.lengthSq()<1e-10&&d.set(0,-1,0).addScaledVector(t,t.y/e)),d.normalize()}function ki(d){let t=Math.min(Math.max(d,0),1);return t*t*(3-2*t)}function qa(d){return d*d*d*(10+d*(-15+6*d))}var Nn=new m(0,1,0),Yt=Math.PI/180,Mf=150*Math.PI/180,Ja=35*Math.PI/180,Ka=5,wf=.2,ja=20*Math.PI/180,$a=30*Math.PI/180,Af=30,Tf=.25,Wr=.55,Ef=1/120,Za=1.3,Rf=.03,Qa=30*Math.PI/180,tl=.3,Gi=class{swing=0;swingTarget=0;config;arms=[];neck;neckPosition=new m;a=new m;b=new m;dir=new m;target=new m;side=new m;right=new m;axis=new m;lateral=new m;q=new F;qWorld=new F;constructor(t,e){this.config=e,this.neck=t.neck;let n=(i,s)=>{i&&this.arms.push({bones:i,restUpper:i.upperArm.quaternion.clone(),restForearm:i.forearm.quaternion.clone(),sign:s,angle:0,velocity:0,shoulder:yt(),forearm:yt(),hand:yt(),restShoulder:i.shoulder?.quaternion.clone(),restHand:i.hand.quaternion.clone(),fingers:i.fingers?new Oi(i.hand,i.fingers,s):void 0,fingerSwing:yt(),reach:yt()})};n(t.leftArm,-1),n(t.rightArm,1)}reset(){this.resetPose(),this.initialized=!1,this.swing=0,this.swingTarget=0}initialized=!1;lastTarget=0;targetRate=0;resetPose(){for(let t of this.arms)t.bones.upperArm.quaternion.copy(t.restUpper),t.bones.forearm.quaternion.copy(t.restForearm),t.bones.hand.quaternion.copy(t.restHand),t.bones.shoulder&&t.restShoulder&&t.bones.shoulder.quaternion.copy(t.restShoulder),t.fingers?.resetPose()}integrate(t,e,n,i,s){let r=p=>i?p.sign>0?i.right:i.left:1,o=this.config,a=-o.armInertia*Yt*n;if(!this.initialized||e===void 0||!(e>0)){for(let p of this.arms)p.angle=t*p.sign*r(p)+(e===void 0?0:a),p.velocity=0;this.initialized=e!==void 0,this.lastTarget=t,this.targetRate=0;return}let l=2*Math.PI*o.armSwingFrequency;this.targetRate+=((t-this.lastTarget)/e-this.targetRate)*(1-Math.exp(-e/Rf)),this.lastTarget=t;let c=Jt(s*(2*o.armSwingDamping/l)*this.targetRate,-Qa,Qa);t+=c;let h=Math.max(Math.ceil(e/Ef-1e-9),Math.ceil(e*l/.5)),u=e/h;for(let p of this.arms){let f=t*p.sign*r(p)+a;for(let g=0;g<h;g++)p.velocity+=(l*l*(f-p.angle)-2*o.armSwingDamping*l*p.velocity)*u,p.angle+=p.velocity*u}}update(t){this.resetPose();let e=t.pose??this.config,n=t.forward,i=this.right.crossVectors(n,Nn).normalize(),s=Jt(-t.feetAhead/(t.stepLength??this.config.stepLength),-Za,Za);this.swingTarget=e.armSwing*Yt*s;let r=this.initialized&&t.dt!==void 0&&t.dt>0;this.integrate(this.swingTarget,t.dt,t.acceleration??0,t.swingScale,t.lead??0),this.swing=this.arms.find(a=>a.sign>0)?.angle??this.swingTarget;let o=this.config;for(let a of this.arms){let{shoulder:l,upperArm:c,forearm:h,hand:u}=a.bones,p=a.angle,f=t.touch?a.sign>0?t.touch.right:t.touch.left:0,g=e.fingerCurl??o.fingerCurl;a.fingers?.pose(g+(Xa-g)*f);let x=a.sign>0?"right":"left";a.reach.target=((e.armReach??0)+(e.armReachSide?.[x]??0))*Yt,r?bt(a.reach,2*Math.PI*o.armSwingFrequency,o.armSwingDamping,t.dt):Vt(a.reach);let y=((e.armForward??0)+(e.armForwardSide?.[x]??0))*Yt+a.reach.value,b=e.armAbduction+(e.abductionTilt??0)*a.sign;if(a.shoulder.target=this.swingTarget*a.sign*o.shoulderSwing*(t.swingScale?a.sign>0?t.swingScale.right:t.swingScale.left:1),r?bt(a.shoulder,4*Math.PI*o.armSwingFrequency,o.armSwingDamping,t.dt):Vt(a.shoulder),l){on(l),this.boneDirection(l,c,this.dir);let N=Math.sign(this.axis.crossVectors(Nn,this.dir).dot(n))||1,R=this.shoulderPlacement(l,n);this.rotateWorld(l,this.q.setFromAxisAngle(Nn,(R+a.shoulder.value)*N)),this.boneDirection(l,c,this.dir);let U=-Math.sign(this.axis.crossVectors(n,this.dir).dot(Nn))||1,E=Math.max(b-Af,0)*Tf;this.rotateWorld(l,this.q.setFromAxisAngle(n,(o.shoulderDrop-E)*Yt*U)),t.shoulderTilt&&this.rotateWorld(l,this.q.setFromAxisAngle(n,t.shoulderTilt))}l?_t(l,c):on(c),this.boneDirection(c,h,this.dir),this.side.copy(i).multiplyScalar(Math.sign(this.dir.dot(i))||a.sign);let _=Math.max(b*Yt+wf*p,0);this.target.copy(Nn).multiplyScalar(-Math.cos(_)).addScaledVector(this.side,Math.sin(_)),this.q.setFromUnitVectors(this.dir,this.target),this.rotateWorld(c,this.q),this.lateral.crossVectors(this.target,n).normalize(),this.rotateWorld(c,this.q.setFromAxisAngle(i,p+y)),this.lateral.applyAxisAngle(i,p+y);let S=Jt(p/(Math.max(e.armSwing,Ka)*Yt),-1,1),v=-a.sign*(e.armInward??0)*Yt*(tl+(1-tl)*(S+1)/2);v!==0&&(this.boneDirection(c,h,this.dir),this.rotateWorld(c,this.q.setFromAxisAngle(this.dir,v)));let M=p+y,T=Jt(p/(Math.max(e.armSwing,Ka)*Yt),0,1),A=(e.elbowBend+(e.elbowBendSide?.[x]??0)+e.elbowSwingBend*T)*Yt;a.forearm.target=M+A;let I=Math.max(e.limbStiffness??1,1),w=Wr+(1-Wr)*(1-1/I);r?bt(a.forearm,2*Math.PI*o.forearmFrequency*I,w,t.dt):Vt(a.forearm);let P=Jt(a.forearm.value-M,0,Mf);this.boneDirection(c,h,this.target),this.boneDirection(h,u,this.dir),this.rotateWorld(h,this.q.setFromUnitVectors(this.dir,this.target)),this.boneDirection(h,u,this.dir),this.axis.copy(this.lateral);let D=this.axis.lengthSq()>1e-8;D&&(this.axis.normalize(),v!==0&&this.axis.applyAxisAngle(this.dir,v),this.rotateWorld(h,this.q.setFromAxisAngle(this.axis,P)));let L=M+P;a.hand.target=L,r?bt(a.hand,2*Math.PI*o.handFrequency*I,w,t.dt):Vt(a.hand);let C=Jt(a.hand.value-L,-Ja,Ja);if(_t(h,u),D&&this.rotateWorld(u,this.q.setFromAxisAngle(this.axis,C)),a.fingers?.active){let N=L+C;a.fingerSwing.target=N,r?bt(a.fingerSwing,2*Math.PI*o.fingerFrequency,Wr,t.dt):Vt(a.fingerSwing);let R=Jt(a.fingerSwing.value-N,-ja,ja)*(1-f)/Math.max(g,1);D&&a.fingers.sway(this.axis,R)}Ct(l??c)}}shoulderPlacement(t,e){if(!this.neck)return 0;t.parent?_t(t.parent,this.neck):on(this.neck);let n=-K(this.neck,this.neckPosition).sub(this.b).dot(e),i=this.b.sub(this.a),s=i.dot(e),r=Math.hypot(i.x,i.z);if(r<1e-6)return 0;let o=Math.asin(Jt(s/r,-1,1)),a=Math.asin(Jt((s+this.config.shoulderForward-n)/r,-1,1));return Jt(a-o,-$a,$a)}boneDirection(t,e,n){return _t(t,e),K(t,this.a),K(e,this.b),n.subVectors(this.b,this.a).normalize()}rotateWorld(t,e){ot(t,this.qWorld),At(t,this.qWorld.premultiply(e))}};function Jt(d,t,e){return Math.min(Math.max(d,t),e)}var el=new m(0,1,0),Wi=Math.PI/180,qi=class{reachFactor=.97;offset=0;angles={yaw:0,roll:0,pitch:0,tilt:0};rig;config;restLocal;restRotation;legLength;segments;hip=new m;tmp=new m;right=new m;q=new F;qAxis=new F;qWorld=new F;yawSpring=yt();rollSpring=yt();tiltSpring=yt();springsReady=!1;riseReady=!1;lastHeight=0;lastRiseSpeed=0;constructor(t,e){this.rig=t,this.config=e,this.restLocal=t.hips.position.clone(),this.restRotation=t.hips.quaternion.clone(),t.root.updateWorldMatrix(!0,!0);let n=s=>{let{thigh:r,shin:o,foot:a}=t[s],l=r.getWorldPosition(new m),c=o.getWorldPosition(new m),h=a.getWorldPosition(new m);return l.distanceTo(c)+c.distanceTo(h)};this.legLength={left:n("left"),right:n("right")};let i=s=>{let{thigh:r,shin:o,foot:a}=t[s],l=r.getWorldPosition(new m),c=o.getWorldPosition(new m),h=a.getWorldPosition(new m);return{upper:l.distanceTo(c),lower:c.distanceTo(h)}};this.segments={left:i("left"),right:i("right")}}maxLegReach(t,e=this.reachFactor){return this.legLength[t]*e}reachWithKnee(t,e){let{upper:n,lower:i}=this.segments[t];return Math.sqrt(n*n+i*i+2*n*i*Math.cos(e))}forgetMotion(){this.springsReady=!1,this.riseReady=!1}reset(t=!0){this.rig.hips.position.copy(this.restLocal),this.rig.hips.quaternion.copy(this.restRotation),t&&this.rig.hips.updateWorldMatrix(!0,!0),this.offset=0,this.angles.yaw=0,this.angles.roll=0,this.angles.pitch=0,this.angles.tilt=0}smoothRise(t,e){if(e===void 0||!(e>0)||!this.riseReady)return this.riseReady=e!==void 0&&e>0,this.lastHeight=t,this.lastRiseSpeed=0,t;let n=2*Math.PI*Nf,i=Math.max(1,Math.ceil(e*n/.5)),s=e/i,r=this.lastHeight,o=this.lastRiseSpeed;for(let a=0;a<i;a++)o+=(n*n*(t-r)-2*n*o)*s,r+=o*s;return r>t&&(r=t,o=Math.min(o,(t-this.lastHeight)/e)),this.lastHeight=r,this.lastRiseSpeed=o,r}update(t,e,n){this.reset(!1);let i=this.rig.hips;e&&(K(i,this.tmp).add(e),Vr(i,this.tmp)),n&&this.orient(t,n);let s=Math.max(n?.standHeight??0,0),r=Math.min(n?.targetHeight??0,0)+s,o=Math.min(Math.max((n?.speed??0)/this.config.walkSpeed,0),1),a=If*((this.legLength.left+this.legLength.right)/2)*o,l=n?.maxReach??this.reachFactor,c=Number.POSITIVE_INFINITY,h=Number.POSITIVE_INFINITY,u=0,p=0;for(let v of["left","right"]){_t(i,this.rig[v].thigh),K(this.rig[v].thigh,this.hip);let M=n?.reachAnkles?.[v]??t[v],T=Math.hypot(this.hip.x-M.x,this.hip.z-M.z),A=N=>M.y+Math.sqrt(Math.max(N*N-T*T,0))-this.hip.y,I=n?.kneeBend?n.kneeWeights?.[v]??0:0;I>0&&(u+=I*A(Math.min(this.reachWithKnee(v,n.kneeBend[v]),this.legLength[v]*l)),p+=I);let w=n?.reachWeights?.[v]??1;if(w<=0)continue;let P=A(this.legLength[v]*l),D=r+(P-r)*w;c=c===Number.POSITIVE_INFINITY?D:Pn(c,D,a);let L=r+(P-r)*w*(1-Math.min(I,1));h=h===Number.POSITIVE_INFINITY?L:Math.min(h,L);let C=n?.landings?n.landingWeights?.[v]??0:0;if(C>0){let N=n.landings[v],R=Math.hypot(this.hip.x-N.x,this.hip.z-N.z),U=this.legLength[v]*l,E=N.y+Math.sqrt(Math.max(U*U-R*R,0))-this.hip.y;h=Math.min(h,r+(E-r)*C)}}let f=p>0?r+(u/p-r)*Math.min(p,1):r,g=Number.isFinite(h)&&a>0?Math.min(Math.max((r-h)/a,0),1):0,x=Number.isFinite(h)?Pn(f,h,a*Math.min(p,1)*g):f,y=a*Math.min(Math.max(n?.limitRounding??0,0),1),b=r-(.17-.08*Math.min(Math.max(n?.limitRounding??0,0),1))*((this.legLength.left+this.legLength.right)/2),_=Pn(Pn(r,c,y),x,a*Pf),S=this.smoothRise(-Pn(-_,-b,.05*this.legLength.left),n?.dt);this.offset=S-s,K(i,this.tmp),this.tmp.y+=S,Vr(i,this.tmp),Ct(i)}orient(t,e){let n=this.config,i=e.forward,s=this.right.crossVectors(i,el).normalize(),r=this.tmp.subVectors(t.right,t.left).dot(i);this.yawSpring.target=n.pelvisRotation*Wi*(e.rotation??nl(r/n.stepLength,-1,1)),this.rollSpring.target=n.pelvisObliquity*Wi*(e.obliquity??e.supportWeights.left-e.supportWeights.right);let o=nl(e.speed/n.walkSpeed,0,1);if(this.tiltSpring.target=-n.pelvisTiltSwing*Wi*o*(e.tilt??0),this.springsReady&&e.dt!==void 0&&e.dt>0){let u=2*Math.PI*n.pelvisFrequency;bt(this.yawSpring,2*u,n.pelvisDamping,e.dt),bt(this.rollSpring,u,n.pelvisDamping,e.dt),bt(this.tiltSpring,4*u,1,e.dt)}else Vt(this.yawSpring),Vt(this.rollSpring),Vt(this.tiltSpring);this.springsReady=e.dt!==void 0;let a=this.yawSpring.value,l=this.rollSpring.value,c=this.tiltSpring.value,h=-n.pelvisTilt*Wi*o+c-(e.extraPitch??0);this.q.setFromAxisAngle(el,a),this.q.multiply(this.qAxis.setFromAxisAngle(i,l)),this.q.multiply(this.qAxis.setFromAxisAngle(s,h)),ot(this.rig.hips,this.qWorld),At(this.rig.hips,this.qWorld.premultiply(this.q)),this.angles.yaw=a,this.angles.roll=l,this.angles.pitch=h,this.angles.tilt=c}},If=.025,Nf=5,Pf=.5;function Pn(d,t,e){if(e<=0)return Math.min(d,t);let n=Math.max(e-Math.abs(d-t),0)/e;return Math.min(d,t)-n*n*e/4}function nl(d,t,e){return Math.min(Math.max(d,t),e)}var Xi=new m(0,1,0),Lf=.06,Cf=.25,il=.5,sl=.9,Ff=3,Df=.25,Of=.25,Uf=.5,Bf=.45,zf=.5,Kt=Math.PI/180,Yi=class{lean=0;turnLean=0;turnLead=0;shoulderLineTilt=0;config;root;bones=[];spine;chest;neck;head;headRestRelative=new F;right=new m;q=new F;qAxis=new F;qWorld=new F;qTarget=new F;hips;springs={spineYaw:yt(),spineRoll:yt(),spinePitch:yt(),chestYaw:yt(),shoulderTilt:yt(),headPitch:yt(),headRoll:yt()};initialized=!1;hipPosition=new m;hipVelocity=new m;hipAcceleration=new m;tmp=new m;velocity=new m;hipSamples=0;hipAccelerationSmooth=new m;headAcceleration=new m;constructor(t,e){this.config=e,this.root=t.root,this.hips=t.hips,this.spine=t.spine,this.chest=t.chest,this.neck=t.neck,this.head=t.head;for(let n of[t.spine,t.chest,t.neck,t.head])n&&this.bones.push({bone:n,rest:n.quaternion.clone()});if(t.head){t.root.updateWorldMatrix(!0,!0);let n=t.root.getWorldQuaternion(new F);this.headRestRelative.copy(n.invert().multiply(t.head.getWorldQuaternion(new F)))}}reset(){this.resetPose(),this.turnLead=0,this.initialized=!1,this.hipSamples=0,this.hipAcceleration.set(0,0,0),this.hipAccelerationSmooth.set(0,0,0),this.headAcceleration.set(0,0,0)}shift(t){this.hipPosition.add(t)}trackHips(t){if(K(this.hips,this.tmp),this.hipSamples>0&&t>0){let e=this.velocity.copy(this.tmp).sub(this.hipPosition).divideScalar(t);this.hipSamples>1&&this.hipAcceleration.subVectors(e,this.hipVelocity).divideScalar(t),this.hipVelocity.copy(e)}this.hipPosition.copy(this.tmp),this.hipSamples=Math.min(this.hipSamples+1,2),t>0&&(this.hipAccelerationSmooth.lerp(this.hipAcceleration,1-Math.exp(-t/Lf)),this.headAcceleration.lerp(this.hipAcceleration,1-Math.exp(-t/Cf)))}resetPose(){for(let{bone:t,rest:e}of this.bones)t.quaternion.copy(e);this.lean=0,this.turnLean=0,this.shoulderLineTilt=0}update(t){this.resetPose();let e=this.config,n=t.forward,i=this.right.crossVectors(n,Xi).normalize(),{yaw:s,roll:r}=t.pelvis;this.lean=ae(e.leanPerAcceleration*t.acceleration,-e.maxLean,e.maxLean)*Kt+(t.extraLean??0),this.turnLean=ae(Math.atan(t.speed*t.angularVelocity/9.81),-e.maxTurnLean*Kt,e.maxTurnLean*Kt),this.turnLead+=(t.turnRemaining-this.turnLead)*(1-Math.exp(-6*t.dt)),this.trackHips(t.dt);let o=e.trunkInertia*Kt,a=e.maxLean*Kt,l=t.airborne?0:ae(o*this.hipAccelerationSmooth.y,-a,a),c=ae(o*this.hipAccelerationSmooth.dot(i),-a,a),h=ae(this.turnLead*e.chestTurnLead,-e.maxChestTurn*Kt,e.maxChestTurn*Kt),u=this.springs;u.spineYaw.target=-s*e.spineCounterRotation,u.spineRoll.target=-this.turnLean+c,u.spinePitch.target=-this.lean-l,u.chestYaw.target=-s*e.chestCounterRotation+h;let p=ae(t.running??0,0,1);u.shoulderTilt.target=r*e.shoulderTilt*(1+(Uf-1)*p);let f=e.headInertia*Kt,g=this.headAcceleration;u.headPitch.target=t.airborne?0:-ae(f*(t.headNod??1)*g.y,-a,a);let x=Ff*(1+(Of-1)*p);u.headRoll.target=ae(x*f*g.dot(i),-a,a);let y=2*Math.PI*e.trunkFrequency;if(!this.initialized||!(t.dt>0)){for(let T of Object.values(u))Vt(T);this.initialized=!0}else bt(u.spineYaw,y,e.trunkDamping,t.dt),bt(u.spineRoll,y,e.trunkDamping,t.dt),bt(u.spinePitch,y,e.trunkDamping,t.dt),bt(u.chestYaw,.75*y,e.trunkDamping,t.dt),bt(u.shoulderTilt,Df*y,e.trunkDamping,t.dt),bt(u.headPitch,il*y,sl,t.dt),bt(u.headRoll,il*y,sl,t.dt);let b=this.spine&&this.chest?e.chestRollShare:this.chest?1:0,_=t.curl??0,S=this.spine&&this.chest?Bf:this.chest?1:0,v=this.hips;if(this.spine&&(this.q.setFromAxisAngle(Xi,u.spineYaw.value),this.q.multiply(this.qAxis.setFromAxisAngle(n,-r*(1-b)+u.spineRoll.value)),this.q.multiply(this.qAxis.setFromAxisAngle(i,u.spinePitch.value-(t.pelvis.tilt??0)-_*(1-S))),this.rotateWorld(v,this.spine,this.q),v=this.spine),this.chest&&(this.q.setFromAxisAngle(Xi,u.chestYaw.value),this.q.multiply(this.qAxis.setFromAxisAngle(n,-r*b)),_!==0&&this.q.multiply(this.qAxis.setFromAxisAngle(i,-_*S)),this.rotateWorld(v,this.chest,this.q),v=this.chest),this.neck&&this.neck!==this.head&&_!==0&&(this.rotateWorld(v,this.neck,this.q.setFromAxisAngle(i,_*zf)),v=this.neck),this.shoulderLineTilt=u.shoulderTilt.value,this.head){let T=ae(this.turnLead*e.headTurnLead,-e.maxHeadTurn*Kt,e.maxHeadTurn*Kt);ot(this.root,this.qTarget).premultiply(this.q.setFromAxisAngle(Xi,T+(t.headOffset?.yaw??0))),t.headOffset?.pitch&&this.qTarget.premultiply(this.q.setFromAxisAngle(i,-t.headOffset.pitch)),this.qTarget.multiply(this.headRestRelative),_t(v,this.head),ot(this.head,this.qWorld),this.qWorld.slerp(this.qTarget,e.headStabilization),this.qWorld.premultiply(this.q.setFromAxisAngle(i,u.headPitch.value)),this.qWorld.premultiply(this.q.setFromAxisAngle(n,u.headRoll.value)),At(this.head,this.qWorld)}let M=this.spine??this.chest??this.head;M&&Ct(M)}rotateWorld(t,e,n){_t(t,e),ot(e,this.qWorld),At(e,this.qWorld.premultiply(n))}};function ae(d,t,e){return Math.min(Math.max(d,t),e)}var Ji=.5,Ki=class{links=[];delta=new F;q=new F;constructor(t){for(let e of[t.left,t.right])this.add(e.thighTwist,e.thigh,e.shin,-Ji),this.add(e.shinTwist,e.shin,e.foot,Ji);for(let e of[t.leftArm,t.rightArm])e&&(this.add(e.upperArmTwist,e.upperArm,e.forearm,-Ji),this.add(e.forearmTwist,e.forearm,e.hand,Ji))}get count(){return this.links.length}add(t,e,n,i){if(!t||n.position.lengthSq()<1e-12)return;let s=n.position.clone().normalize(),r=t.quaternion.clone(),o=i>0?n:e,a=o.quaternion.clone(),l=i>0?s.clone().applyQuaternion(a.clone().invert()):s.clone();this.links.push({bone:t,rest:r,axis:s.clone().applyQuaternion(r.clone().invert()),source:o,sourceRest:a,sourceAxis:l,share:i})}update(){for(let t of this.links){this.delta.copy(t.sourceRest).invert().multiply(t.source.quaternion);let e=Vf(this.delta,t.sourceAxis);this.q.setFromAxisAngle(t.axis,e*t.share),t.bone.quaternion.copy(t.rest).multiply(this.q)}}reset(){for(let t of this.links)t.bone.quaternion.copy(t.rest)}};function Vf(d,t){let e=d.x*t.x+d.y*t.y+d.z*t.z,n=d.w<0?-1:1;return 2*Math.atan2(e*n,d.w*n)}var Ln=class{leg;solver=new Ce;restThigh;restShin;restFoot;hingeAxis=new m;constructor(t,e){this.leg=t,this.restThigh=t.thigh.quaternion.clone(),this.restShin=t.shin.quaternion.clone(),this.restFoot=t.foot.quaternion.clone(),t.thigh.updateWorldMatrix(!0,!0);let n=t.thigh.getWorldPosition(new m),i=t.foot.getWorldPosition(new m).sub(n).normalize(),s=e.clone().addScaledVector(i,-e.dot(i)).normalize(),r=t.thigh.getWorldQuaternion(new F);this.hingeAxis.crossVectors(i,s).normalize().applyQuaternion(r.invert())}resetToRest(){this.leg.thigh.quaternion.copy(this.restThigh),this.leg.shin.quaternion.copy(this.restShin),this.leg.foot.quaternion.copy(this.restFoot)}solve(t,e,n){this.resetToRest();let i=this.solver.solve({rootBone:this.leg.thigh,middleBone:this.leg.shin,endBone:this.leg.foot,target:t,poleTarget:e,hingeAxis:this.hingeAxis});return n&&(At(this.leg.foot,n),Ct(this.leg.foot)),i}};var rl=8;function qr(d){d.root.updateMatrixWorld(!0);let t=d.root.getWorldPosition(new m).y,e=d.hips.getWorldPosition(new m).y-t,n=d.neck??d.chest,i=n?Math.max(n.getWorldPosition(new m).y-t,e*1.2):e*1.5;return{hips:[e*.8,e*1.1],chest:[e+(i-e)*.5,i]}}function ol(d,t){d.root.updateMatrixWorld(!0);let e=[];if(d.root.traverse(h=>{h instanceof oe&&h.skeleton&&h.geometry.getAttribute("skinIndex")&&e.push(h)}),e.length===0)return null;let n=new Set([d.hips,d.left.thigh,d.right.thigh]);for(let h of[d.spine,d.chest,d.left.thighTwist,d.right.thighTwist])h&&n.add(h);let i=d.root.getWorldPosition(new m),s=d.hips.getWorldPosition(new m),r=new m(-t.x,0,-t.z).normalize(),o=qr(d),a={hips:Number.NEGATIVE_INFINITY,chest:Number.NEGATIVE_INFINITY},l={hips:0,chest:0},c=new m;for(let h of e){let u=h.geometry.getAttribute("skinIndex"),p=h.geometry.getAttribute("skinWeight"),f=h.geometry.getAttribute("position");if(!u||!p||!f)continue;let g=h.skeleton.bones.map(x=>n.has(x));if(g.some(Boolean))for(let x=0;x<f.count;x++){let y=0;for(let S=1;S<4;S++)p.getComponent(x,S)>p.getComponent(x,y)&&(y=S);if(!g[u.getComponent(x,y)])continue;h.getVertexPosition(x,c).applyMatrix4(h.matrixWorld);let b=c.y-i.y,_=(c.x-s.x)*r.x+(c.z-s.z)*r.z;for(let S of["hips","chest"]){let[v,M]=o[S];b<v||b>M||(a[S]=Math.max(a[S],_),l[S]++)}}}return l.hips<rl||l.chest<rl||!(a.hips>0)||!(a.chest>0)?null:a}var kf=8;function ll(d,t){d.root.updateMatrixWorld(!0);let e=[];return d.root.traverse(n=>{n instanceof oe&&n.skeleton&&n.geometry.getAttribute("skinIndex")&&e.push(n)}),{left:al(d.left,e,t),right:al(d.right,e,t)}}function al(d,t,e){let n=d.foot.getWorldPosition(new m),i=d.toe?.getWorldPosition(new m),s=i?i.clone().sub(n).setY(0):e.clone().setY(0);if(s.lengthSq()<1e-12)return null;s.normalize();let r=new Set([d.foot,d.shin]);d.toe&&r.add(d.toe),d.shinTwist&&r.add(d.shinTwist);let o=new m,a=Number.NEGATIVE_INFINITY,l=Number.NEGATIVE_INFINITY,c=0;for(let u of t){let p=u.geometry.getAttribute("skinIndex"),f=u.geometry.getAttribute("skinWeight"),g=u.geometry.getAttribute("position");if(!p||!f||!g)continue;let x=u.skeleton.bones.map(y=>r.has(y));if(x.some(Boolean))for(let y=0;y<g.count;y++){let b=0;for(let S=1;S<4;S++)f.getComponent(y,S)>f.getComponent(y,b)&&(b=S);if(!x[p.getComponent(y,b)]||(u.getVertexPosition(y,o).applyMatrix4(u.matrixWorld),o.y>n.y))continue;let _=(o.x-n.x)*s.x+(o.z-n.z)*s.z;a=Math.max(a,_),l=Math.max(l,-_),c++}}if(c<kf)return null;let h=i?(i.x-n.x)*s.x+(i.z-n.z)*s.z:0;return a>h?{front:a,back:Math.max(l,0)}:null}var Hf=new m(0,1,0),Cn=1.4,Xr=5,Gf=.3,Wf=Math.cos(3*Math.PI/180),ji=class{ledge=!1;out=new m(0,0,1);wallPoint=new m;width=Number.POSITIVE_INFINITY;end=new m(Number.NaN,0,0);detector;hit=pt();origin=new m;right=new m;base=new m;first=new m;side=1;constructor(t){this.detector=t}reset(){this.ledge=!1,this.width=Number.POSITIVE_INFINITY,this.end.x=Number.NaN,this.side=1}shift(t){this.wallPoint.add(t),this.end.add(t)}onLedge(t,e){return this.ledge?!0:Number.isNaN(this.end.x)?!1:(this.end.x-t.x)*e.x+(this.end.z-t.z)*e.z>0?!0:(this.end.x=Number.NaN,!1)}fromWall(t){return(t.x-this.wallPoint.x)*this.out.x+(t.z-this.wallPoint.z)*this.out.z}probe(t){let e=this.right.crossVectors(t.forward,Hf).normalize(),n=0,i=S=>(n++,this.cutAt(t,e,S));this.base.copy(t.point);let s=this.side;this.side=-s;let r=t.width/2,o=i(s*r);if(o==="ground"||o==="other"){if(!this.ledge)return n;if(s=-s,o=i(s*r),o==="ground"||o==="other")return this.setNone(t.point,n)}if(i(0)!=="ground")return n;let a=o,l=this.boundary(0,s*r,a,i),c=a==="drop"?"wall":"drop",h=l-s*t.width;if(i(h)!==c)return this.setNone(t.point,n);let u=this.boundary(0,h,c,i),p=a==="wall"?l:u,f=a==="wall"?u:l;this.first.copy(t.point).addScaledVector(e,p),this.base.copy(t.point).addScaledVector(t.forward,-Gf);let g=Math.sign(p)||1,x=p+g*t.width,y=t.forward.x,b=t.forward.z;if(i(f/2+p/2)==="ground"&&i(x)==="wall"){let S=this.boundary(f/2+p/2,x,"wall",i,Xr+1),v=this.first.x-(this.base.x+e.x*S),M=this.first.z-(this.base.z+e.z*S),T=Math.hypot(v,M);T>1e-6&&Math.abs(v*t.forward.x+M*t.forward.z)/T<Wf&&(y=v/T,b=M/T)}return this.base.copy(t.point),this.out.set(-b,0,y),(f-p)*(e.x*this.out.x+e.z*this.out.z)<0&&this.out.negate(),this.wallPoint.copy(this.first),this.wallPoint.y=t.ground,this.width=Math.abs(f-p)*Math.abs(e.x*this.out.x+e.z*this.out.z),this.ledge=!0,this.end.x=Number.NaN,n}wallDistance(t,e,n,i,s,r,o){let a=p=>{o.count++;let f=this.origin.copy(t).addScaledVector(e,-p);return f.y=i,this.detector.castDown(f,i-n,this.hit)?this.hit.point.y>=n:!1},l=0,c=s,h=Xr+2,u=s/16;if(Number.isFinite(r)&&r-u>0&&r+u<s&&!a(r-u)&&a(r+u)&&(l=r-u,c=r+u,h=3),h>3){if(a(0))return 0;if(!a(s))return Number.POSITIVE_INFINITY}for(let p=0;p<h;p++){let f=(l+c)/2;a(f)?c=f:l=f}return(l+c)/2}setNone(t,e){return this.ledge&&this.end.copy(t),this.ledge=!1,this.width=Number.POSITIVE_INFINITY,e}boundary(t,e,n,i,s=Xr){for(let r=0;r<s;r++){let o=(t+e)/2;i(o)===n?e=o:t=o}return(t+e)/2}cutAt(t,e,n){let i=this.origin.copy(this.base).addScaledVector(e,n);if(i.y=t.ground+t.rayHeight,!this.detector.castDown(i,t.rayHeight+t.drop,this.hit))return"drop";let s=this.hit.point.y-t.ground;return this.hit.distance<0||s>=t.wall?"wall":s<-t.drop?"drop":Math.abs(s)<=t.drop/4?"ground":"other"}};var qf=new m(0,1,0),Fe=.125,cl=5,hl=.25,Xf=Math.cos(3*Math.PI/180),ul=.25,$i=class{narrow=!1;center=new m;across=new m(1,0,0);width=Number.POSITIVE_INFINITY;end=new m(Number.NaN,0,0);detector;hit=pt();origin=new m;right=new m;level=0;base=new m;side=1;away=[Number.NaN,Number.NaN];constructor(t){this.detector=t}reset(){this.narrow=!1,this.width=Number.POSITIVE_INFINITY,this.end.x=Number.NaN,this.side=1,this.away[0]=this.away[1]=Number.NaN}shift(t){this.center.add(t),this.end.add(t)}onPath(t,e){return this.narrow?!0:Number.isNaN(this.end.x)?!1:(this.end.x-t.x)*e.x+(this.end.z-t.z)*e.z>0?!0:(this.end.x=Number.NaN,!1)}probe(t){let e=this.right.crossVectors(t.forward,qf).normalize(),n=0,i=u=>(n++,this.dropAt(t,e,u));this.base.copy(t.point);let s=this.side;this.side=-s;let r=t.width/2;if(this.level=t.ground,t.levelAhead){n++;let u=this.origin.copy(t.point);u.y=t.ground+t.rayHeight,this.detector.castDown(u,2*t.rayHeight,this.hit)&&(this.level=this.hit.point.y)}let o=e.dot(this.across),a=this.narrow?this.offset(t.point)/(o<0?Math.min(o,-.5):Math.max(o,.5)):0;if(!i(a+s*r)){if(!this.narrow||!i(a-s*r))return this.narrow&&this.setWide(t.point),n;s=-s}if(i(a))return n;let l=this.edge(a,a+s*r,i),c=l-s*t.width;if(!i(c))return this.narrow&&this.setWide(t.point),n;let h=this.edge(a,c,i);return this.center.copy(t.point).addScaledVector(e,(l+h)/2),this.center.y=this.level,n+=this.direction(t,e,s,l,(l+h)/2),!this.narrow&&(n++,this.endsAt(t,e))||(this.narrow=!0,this.end.x=Number.NaN,this.width=Math.abs(l-h)*Math.abs(e.dot(this.across)),this.away[0]=this.away[1]=Number.NaN),n}dropsAway(t,e,n,i){let s=t>0?1:0;if(Number.isNaN(this.away[s])){let r=(t>0?1:-1)*(this.width/2+n),o=this.origin.copy(this.center).addScaledVector(this.across,r);o.y=this.center.y+i;let a=this.detector.castDown(o,i+e,this.hit);this.away[s]=!a||this.hit.point.y<this.center.y-e?1:0}return this.away[s]===1}direction(t,e,n,i,s){let r=0;this.across.copy(e);let o=t.forward;this.base.copy(t.point).addScaledVector(o,-hl);let a=x=>(r++,this.dropAt(t,e,x)),l=s+n*t.width;if(a(s)||!a(l))return this.base.copy(t.point),r;let c=this.edge(s,l,a,cl+1);this.base.copy(t.point);let h=hl,u=i-c,p=Math.hypot(h,u),f=(o.x*h+e.x*u)/p,g=(o.z*h+e.z*u)/p;return this.across.set(-g,0,f),this.across.dot(e)<0&&this.across.negate(),this.across.dot(e)>Xf&&this.across.copy(e),r}endsAt(t,e){let n=-this.across.z,i=this.across.x;n*t.forward.x+i*t.forward.z<0&&(n=-n,i=-i),this.base.copy(this.center),this.base.x+=n*ul,this.base.z+=i*ul;let s=this.dropAt(t,e,0);return this.base.copy(t.point),s}offset(t){return(this.center.x-t.x)*this.across.x+(this.center.z-t.z)*this.across.z}setWide(t){this.narrow=!1,this.width=Number.POSITIVE_INFINITY,this.end.copy(t)}edge(t,e,n,i=cl){for(let s=0;s<i;s++){let r=(t+e)/2;n(r)?e=r:t=r}return(t+e)/2}dropAt(t,e,n){let i=this.origin.copy(this.base).addScaledVector(e,n);return i.y=this.level+t.rayHeight,this.detector.castDown(i,t.rayHeight+t.drop,this.hit)?this.hit.point.y<this.level-t.drop:!0}};var Zi={castHeight:.5,castDepth:.6,maxFootTilt:35*Math.PI/180,toeTolerance:.002},Fn=new m(0,1,0),Yf=new F,Jf=.1,ln=class{leg;config;state;ankleHeight;detector;characterRoot;restAnkleLocal=new m;restToeOffsetLocal=new m;hasToe;soleDir=new m;v=new m;n=new m;m0=new j;m1=new j;restFootRelRotation=new F;tilt=new F;qRoot=new F;qYaw=new F;binormal0=new m;binormal1=new m;ankleRayOrigin=new m;ankleHit=pt();constructor(t,e,n,i=Zi){this.detector=t,this.characterRoot=e,this.leg=n,this.config=i,e.updateWorldMatrix(!0,!0);let s=n.foot.getWorldPosition(new m),r=e.getWorldPosition(new m);if(this.ankleHeight=s.y-r.y,this.restAnkleLocal.copy(e.worldToLocal(s.clone())),this.hasToe=n.toe!==void 0,n.toe){let l=e.worldToLocal(n.toe.getWorldPosition(new m)),c=e.getWorldScale(new m);this.restToeOffsetLocal.subVectors(l,this.restAnkleLocal).multiply(c).setY(0)}let o=e.getWorldQuaternion(new F),a=n.foot.getWorldQuaternion(new F);this.restFootRelRotation.copy(o.invert().multiply(a)),this.state={grounded:!1,hit:pt(),rayOrigin:new m,rayEnd:new m,toeGrounded:!1,toeHit:pt(),toeRayOrigin:new m,toeRayEnd:new m,usedToe:!1,ankleTarget:new m,footRotation:new F}}restAnklePosition(t){return this.characterRoot.updateWorldMatrix(!0,!1),this.characterRoot.localToWorld(t.copy(this.restAnkleLocal))}update(t,e=0,n=0){let{state:i,config:s,tilt:r}=this,o=s.castHeight+s.castDepth+n;if(this.characterRoot.getWorldQuaternion(this.qRoot),e!==0&&this.qRoot.premultiply(this.qYaw.setFromAxisAngle(Fn,e)),i.rayOrigin.copy(t),i.rayOrigin.y+=s.castHeight,i.rayEnd.copy(i.rayOrigin),i.rayEnd.y-=o,i.grounded=this.detector.castDown(i.rayOrigin,o,i.hit),i.toeGrounded=!1,i.usedToe=!1,this.hasToe&&(this.v.copy(this.restToeOffsetLocal).applyQuaternion(this.qRoot),i.toeRayOrigin.copy(i.rayOrigin).add(this.v),i.toeRayEnd.copy(i.toeRayOrigin),i.toeRayEnd.y-=o,i.toeGrounded=this.detector.castDown(i.toeRayOrigin,o,i.toeHit)),!i.grounded)r.identity(),i.ankleTarget.copy(t);else{let a=i.hit.point,l=i.hit.normal;i.toeGrounded&&this.toeAboveHeelPlane()?(i.usedToe=!0,this.soleDir.subVectors(i.toeHit.point,a).normalize(),this.n.addVectors(l,i.toeHit.normal).normalize(),this.n.addScaledVector(this.soleDir,-this.n.dot(this.soleDir)).normalize(),this.v.copy(this.restToeOffsetLocal).applyQuaternion(this.qRoot).normalize(),this.m0.makeBasis(this.v,Fn,this.binormal0.crossVectors(this.v,Fn)).transpose(),this.m1.makeBasis(this.soleDir,this.n,this.binormal1.crossVectors(this.soleDir,this.n)).multiply(this.m0),r.setFromRotationMatrix(this.m1)):r.setFromUnitVectors(Fn,l);let c=2*Math.acos(Math.min(1,Math.abs(r.w)));c>s.maxFootTilt&&r.slerp(Yf,1-s.maxFootTilt/c),this.n.copy(Fn).applyQuaternion(r),i.ankleTarget.copy(a).addScaledVector(this.n,this.ankleHeight);let h=i.ankleTarget.x-a.x,u=i.ankleTarget.z-a.z,p=Jf*this.ankleHeight;h*h+u*u>p*p&&(this.ankleRayOrigin.set(i.ankleTarget.x,i.rayOrigin.y,i.ankleTarget.z),this.detector.castDown(this.ankleRayOrigin,o,this.ankleHit)&&(i.ankleTarget.y+=this.belowSole(this.ankleHit.point)))}return i.footRotation.copy(r).multiply(this.qRoot).multiply(this.restFootRelRotation),i}belowSole(t){let e=this.state.hit.point,n=this.n,i=e.y-(n.x*(t.x-e.x)+n.z*(t.z-e.z))/n.y;return Math.max(0,t.y-i)}toeAboveHeelPlane(){let{hit:t,toeHit:e}=this.state,n=t.normal;if(n.y<1e-6)return!0;let i=e.point,s=t.point.y-(n.x*(i.x-t.point.x)+n.z*(i.z-t.point.z))/n.y;return i.y>s+this.config.toeTolerance}};var Kf=new m(0,1,0),Qi=class{heelLocal=new m;toeLocal=new m;axisLocal=new m;ballLocal=new m;toe;toeRest=new F;toeAxis=new m;qToe=new F;pivot=new m;axis=new m;q=new F;constructor(t,e){e.updateWorldMatrix(!0,!0);let n=t.foot.getWorldPosition(new m),i=e.getWorldPosition(new m).y,s=t.foot.getWorldQuaternion(new F).invert();this.heelLocal.set(0,i-n.y,0).applyQuaternion(s);let r=new m;if(t.toe){let l=t.toe.getWorldPosition(new m);r.subVectors(l,n).setY(0),this.toeLocal.set(l.x-n.x,i-n.y,l.z-n.z).applyQuaternion(s)}else r.set(0,0,-1).applyQuaternion(t.foot.getWorldQuaternion(new F)).setY(0),r.normalize().multiplyScalar(.15),this.toeLocal.set(r.x,i-n.y,r.z).applyQuaternion(s);let o=new m().crossVectors(Kf,r).normalize(),a=new m(0,i-n.y,0).sub(new m(r.x,i-n.y,r.z));a.applyAxisAngle(o,.1),a.y<0&&o.negate(),this.axisLocal.copy(o).applyQuaternion(s),this.ballLocal.copy(this.toeLocal),t.toe&&(this.ballLocal.copy(t.toe.getWorldPosition(new m)).sub(n).applyQuaternion(s),t.toe.parent===t.foot&&(this.toe=t.toe,this.toeRest.copy(t.toe.quaternion),this.toeAxis.copy(this.axisLocal).applyQuaternion(this.toeRest.clone().invert())))}bendToe(t){this.toe&&this.toe.quaternion.copy(this.toeRest).multiply(this.qToe.setFromAxisAngle(this.toeAxis,-t))}roll(t,e,n,i){i!==0&&(this.pivot.copy(n==="heel"?this.heelLocal:this.ballLocal).applyQuaternion(e).add(t),this.axis.copy(this.axisLocal).applyQuaternion(e),this.q.setFromAxisAngle(this.axis,i),t.sub(this.pivot).applyQuaternion(this.q).add(this.pivot),e.premultiply(this.q))}};var De=new m(0,1,0),dl=.8,ts=class{config;deepLanding=!0;widthOverride=null;toeOut=0;stagger=0;landingShift=new m;rig;placements;homeLocal;tmp=new m;tmp2=new m;landingGrounded={left:!0,right:!0};zero=new m;rootWorld=new m;settleTarget=new m;settleRotation=new F;restHomeLocal;appliedStepWidth=void 0;hipWidthLocal;thighLocal;restReachLocal;standLiftLocal=0;forwardLocal=null;appliedAnkleBack=void 0;constructor(t,e,n,i){this.rig=t,this.placements=e,this.config=n,t.root.updateWorldMatrix(!0,!0);let s=a=>t.root.worldToLocal(t[a].foot.getWorldPosition(new m));this.homeLocal={left:s("left"),right:s("right")},this.restHomeLocal={left:this.homeLocal.left.clone(),right:this.homeLocal.right.clone()};let r=a=>t.root.worldToLocal(t[a].thigh.getWorldPosition(new m));if(this.thighLocal={left:r("left"),right:r("right")},this.restReachLocal={left:this.thighLocal.left.distanceTo(this.restHomeLocal.left),right:this.thighLocal.right.distanceTo(this.restHomeLocal.right)},i){let a=t.root.getWorldQuaternion(new F).invert();this.forwardLocal=i.clone().applyQuaternion(a),this.forwardLocal.addScaledVector(De,-this.forwardLocal.dot(De)).normalize();let l=this.tmp2.addVectors(this.thighLocal.left,this.thighLocal.right).multiplyScalar(.5);for(let c of["left","right"]){let h=this.restHomeLocal[c];h.addScaledVector(this.forwardLocal,-this.tmp.subVectors(h,l).dot(this.forwardLocal))}}let o=this.tmp.subVectors(this.restHomeLocal.right,this.restHomeLocal.left);o.addScaledVector(De,-o.dot(De)).normalize(),this.hipWidthLocal=Math.abs(this.tmp2.subVectors(this.thighLocal.right,this.thighLocal.left).dot(o)),this.syncStepWidth()}standHeight(){return this.standLiftLocal===0?0:this.standLiftLocal*this.tmp.setFromMatrixScale(this.rig.root.matrixWorld).y}syncStepWidth(){let t=this.widthOverride??this.config.stepWidth,e=this.config.ankleBack;if(t===this.appliedStepWidth&&e===this.appliedAnkleBack)return;this.appliedStepWidth=t,this.appliedAnkleBack=e,this.homeLocal.left.copy(this.restHomeLocal.left),this.homeLocal.right.copy(this.restHomeLocal.right);let n=this.rig.root.getWorldScale(this.tmp).x;this.applyStepWidth(t===null?this.hipWidthLocal*dl:t/n),this.forwardLocal&&(this.homeLocal.left.addScaledVector(this.forwardLocal,-e/n),this.homeLocal.right.addScaledVector(this.forwardLocal,-e/n)),this.standLiftLocal=Math.max(0,Math.min(this.standLift("left"),this.standLift("right")))}standLift(t){let e=this.thighLocal[t],n=this.homeLocal[t],i=Math.hypot(e.x-n.x,e.z-n.z),s=this.restReachLocal[t];return Math.sqrt(Math.max(s*s-i*i,0))-(e.y-n.y)}homePosition(t,e){if(e.copy(this.homeLocal[t]),this.stagger!==0&&this.forwardLocal){let n=this.tmp2.setFromMatrixScale(this.rig.root.matrixWorld).x;e.addScaledVector(this.forwardLocal,(t==="left"?1:-1)*this.stagger/2/n)}return this.rig.root.localToWorld(e)}homeError(t){return this.homePosition(t.side,this.tmp),Math.hypot(t.position.x-this.tmp.x,t.position.z-this.tmp.z)}settleError(t,e,n){return this.planLanding(t.side,this.zero,this.zero,0,this.settleTarget,this.settleRotation),n?.(this.settleTarget,this.settleRotation),e.set(t.planted.x-this.settleTarget.x,0,t.planted.z-this.settleTarget.z),{distance:e.length(),angle:t.plantedRotation.angleTo(this.settleRotation)}}planLanding(t,e,n,i,s,r,o=0,a=o){if(this.homePosition(t,s),o!==0){let l=this.rig.root.getWorldPosition(this.rootWorld);s.sub(l).applyAxisAngle(De,o).add(l)}s.add(e).add(this.landingShift),this.tmp2.set(n.x,0,n.z),this.tmp2.lengthSq()>1e-8&&s.addScaledVector(this.tmp2.normalize(),i),this.placeLanding(t,s,a,s,r)}placeLanding(t,e,n,i,s){n+=this.toeOutYaw(t);let r=this.placements[t].update(e,n);!r.grounded&&this.deepLanding&&(r=this.placements[t].update(e,n,this.config.groundProbeDepth)),this.landingGrounded[t]=r.grounded,i.copy(r.ankleTarget),s.copy(r.footRotation)}toeOutYaw(t){return t==="left"?this.toeOut:-this.toeOut}placement(t){return this.placements[t]}naturalStepWidth(){return this.config.stepWidth??this.hipWidthLocal*dl*this.tmp.setFromMatrixScale(this.rig.root.matrixWorld).x}applyStepWidth(t){let{left:e,right:n}=this.homeLocal,i=this.tmp.addVectors(e,n).multiplyScalar(.5),s=this.tmp2.subVectors(n,e);s.addScaledVector(De,-s.dot(De)).normalize();let r=e.y,o=n.y;e.copy(i).addScaledVector(s,-t/2).setY(r),n.copy(i).addScaledVector(s,t/2).setY(o)}};var jf=["left","right"];var es=class{mode="idle";phase=0;frequency=0;blend=0;pace=0;duty={left:0,right:0};offsets={left:0,right:.5};config;events=[];constructor(t){this.config=t,this.reset()}reset(){this.mode="idle",this.frequency=0,this.blend=0,this.pace=0,this.duty.left=this.config.dutyFactor,this.duty.right=this.config.dutyFactor,this.phase=(this.config.dutyFactor-.5)/2}runFactor(t){let{runStartSpeed:e,runTransition:n}=this.config;return Yr((t-e)/Math.max(n,1e-6))}paceFactor(t){let{jogSpeed:e,runSpeed:n}=this.config;return n>e?Yr((t-e)/(n-e)):0}mix(t,e){return t+(e-t)*this.blend}run(t,e,n=this.pace){return t+(e-t)*n}dutyFor(t,e=0){let{dutyFactor:n,jogDutyFactor:i,runDutyFactor:s}=this.config;return n+(this.run(i,s,e)-n)*t}dutyAt(t){return this.dutyFor(this.runFactor(t),this.paceFactor(t))}footPhase(t){return pl(this.phase+this.offsets[t])}isStance(t){return this.mode==="idle"||this.footPhase(t)<this.duty[t]}liftPhase(t){return this.liftAndPlant(t).lift}maxLiftShare(){return .45+(.3-.45)*this.blend}liftAndPlant(t){let e=this.duty[t];return{lift:Math.min(this.config.liftFraction,e*this.maxLiftShare()),plant:Math.min(this.config.plantFraction,e*.25)}}footState(t){if(this.mode==="idle")return"PLANTED";let e=this.footPhase(t),n=this.duty[t],{lift:i,plant:s}=this.liftAndPlant(t);return e<s?"PLANT":e<n-i?"PLANTED":e<n?"LIFT":"SWING"}swingProgress(t){let e=this.footPhase(t),n=this.duty[t];return e<n?0:(e-n)/(1-n)}stateProgress(t){let e=this.footPhase(t),n=this.duty[t],{lift:i,plant:s}=this.liftAndPlant(t);switch(this.footState(t)){case"PLANT":return e/s;case"LIFT":return(e-(n-i))/i;case"SWING":return this.swingProgress(t);default:return 0}}stepFrequencyFor(t,e=0){let n=this.config,i=y=>Math.max(n.minStepFrequency,n.stepFrequency*Math.sqrt(Math.max(y,0)/n.walkSpeed)),s=i(t),r=Math.min(n.runStartSpeed,n.runSpeed),o=Math.min(Math.max(n.jogSpeed,r),n.runSpeed),a=Jr((t-r)/Math.max(o-r,1e-6)),l=i(r),c=l+(n.jogStepFrequency-l)*a,h=this.paceFactor(t),u=this.run(c,n.runStepFrequency,Jr((t-o)/Math.max(n.runSpeed-o,1e-6))),p=this.runFactor(t),f=s+(u-s)*p,g=n.stepLength+(this.run(n.jogStepLength,n.runStepLength,h)-n.stepLength)*p,x=2*Math.abs(e)/(n.maxTurnPerStep*this.turnPerStepScale*Math.PI/180);return Math.max(f,t/g,x,this.minFrequency)}swingDuration(t,e,n){return(1-n)/this.cycleFrequency(t,e)}stanceDuration(t,e=0){return this.dutyAt(t)/this.cycleFrequency(t,e)}frequencyScale=1;turnPerStepScale=1;minFrequency=0;cycleFrequency(t,e=0){return this.stepFrequencyFor(t,e)/2*this.frequencyScale}supportWeight(t){if(this.mode==="idle")return .5;let e=t==="left"?"right":"left";if(!this.isStance(t))return 0;if(!this.isStance(e))return 1;let n=this.footPhase(t),i=this.footPhase(e),s=n<i,r=s?e:t,o=this.duty[r]-.5;if(o<=0)return .5;let a=Yr(Math.min((s?n:i)/o,1));return s?a:1-a}doubleSupport(){return this.footPhase("left")<this.duty.left&&this.footPhase("right")<this.duty.right}update(t,e,n=0){if(this.events.length=0,this.blend=this.runFactor(e),this.pace=this.paceFactor(e),this.mode!=="walk")return this.frequency=0,this.events;let i=this.cycleFrequency(e,n),s=1.5*t;this.frequency=this.frequency>0?this.frequency+Math.min(Math.max(i-this.frequency,-s),s):i;let r={left:this.footPhase("left"),right:this.footPhase("right")};this.phase=pl(this.phase+this.frequency*t);for(let o of jf){let a=r[o],l=this.footPhase(o),c=this.duty[o];a<c&&l>=c&&this.events.push({side:o,type:"liftoff"}),l<a&&(this.events.push({side:o,type:"touchdown"}),this.duty[o]=this.dutyFor(this.blend,this.pace))}return this.events}};function Jr(d){return Math.min(Math.max(d,0),1)}function Yr(d){let t=Jr(d);return t*t*(3-2*t)}function pl(d){return d-Math.floor(d)}var $f=.2142857142857143;function cn(d){return $f*d.walkSpeed}var Zf=.5,fl=35,Qf=40,tm=.5,em=20,ml=12,nm=.15,im=1.5,sm=2.5,rm=.184,om=.552,am=1.5,lm=130,gl=80,cm=170,hm=15,um=20,dm=1.5,pm=.03,fm=.5,mm=.55,gm=6,xm=.1,ym=12,bm=8,_m=20,vm=8,Sm=12,Mm=.5,wm=1.5,jr=(d,t,e)=>Math.min(Math.max(d,t),e);function $r(d,t){return d.landingTime*jr(Math.sqrt(t/Math.max(d.jumpSpeed,1e-6)),Mm,wm)}function Kr(d,t,e){let n=d*d-2*e*t;return n<0?Number.NaN:(d+Math.sqrt(n))/e}function _e(d,t){let e=Math.max(d.gravity,1e-6),n=Math.max(d.jumpSpeed,1e-6),i=Math.max(t.speed,0),s=t.rise??0,r=t.intent??{},o=Math.max(.2*n,Math.sqrt(Math.max(2*e*s,0))+.001),a=!0,l=i,c=n/e,h=i>=cn(d)?n*(1-Zf*Math.min(i/Math.max(d.runSpeed,1e-6),1)):n,u=r.height,p=r.distance;if(u!==void 0&&u>0&&(h=Math.sqrt(2*e*u)),p!==void 0&&p>0)if(u!==void 0&&u>0)l=p/(Kr(Math.max(h,o),s,e)||1);else if(i>=cn(d)){let C=p/i;h=s/C+e*C/2}else{let C=25*Math.PI/180,N=0,R=4*n;for(let U=0;U<40;U++){let E=(N+R)/2,O=Kr(E*Math.sin(C),s,e);E*Math.cos(C)*O>=p?R=E:N=E}l=R*Math.cos(C),h=R*Math.sin(C)}h<o&&((u!==void 0||s>0)&&(a=!1),h=o);let f=(C,N)=>Math.hypot(.6*C,N)/n,g=f(l-i,h);if(g>1.25){a=!1;let C=1.25/g;l=i+(l-i)*C,h=Math.max(h*C,o),g=f(l-i,h)}let x=Kr(h,s,e);Number.isNaN(x)&&(a=!1,x=h/e),p!==void 0&&l*x<p-1e-6&&(a=!1);let y=Math.sqrt(Math.max(h*h-2*e*s,0)),b=x/(2*n/e),_=t.stride??!1,S=!_&&(t.standing??i<cn(d)),v=d.jumpCrouch*g**im,M=27*v/(4*h),T=M*2/3,A=M/3,I=fl*g,w=0,P=ml*g*(Math.PI/180),D=0,L=1;if(S){let C=Math.atan2(h,.6*Math.max(l-i,0))/(Math.PI/180);L=jr((C-25)/65,0,1),v=Math.max(d.jumpCrouch*g**sm,h*rm*c/2),A=2*v/h,T=om*c*Math.sqrt(g),M=T+A,I=fl*g**am,w=Math.min((gl+(lm-gl)*L)*g,cm),P=(ml+hm*(1-L))*g*(Math.PI/180),D=um*(1-L)*g*(Math.PI/180)}return{approach:i,vx:l,vy:h,flight:x,distance:l*x,height:h*h/(2*e),rise:s,impact:y,reachable:a,effort:g,standing:S,stride:_,crouch:v,takeoffTime:M,descentTime:T,pushTime:A,armBack:I,armUp:w,lean:P,leanTakeoff:D,toeOff:d.jumpToeOff*Math.min(g,1),armForward:Qf*g,armAirTime:_?tm*b:x,tuck:d.jumpTuck*Math.min(b,dm),tuckDelay:_?0:pm*x,tuckTime:_?nm*b:fm*x,landingPrep:_?d.jumpLandingPrep*b:mm*x,airLean:_?0:(gm+vm*(1-L))*g*(Math.PI/180),gaze:_?0:Sm*(Math.PI/180),armLanding:em*(y/n),landingTime:$r(d,y),preflex:_?0:d.jumpCrouch*xm*jr((y/n)**2,.5,2),armSpread:_?0:ym*Math.min(y/n,1.5),landingRoll:S?(_m*(1-L)-bm*L)*(Math.PI/180):0}}var Am=Math.PI/180,Tm=.7,xl=.2,Em=.25,Rm=.7,yl=.4,Mt=d=>{let t=Math.min(Math.max(d,0),1);return t*t*(3-2*t)},ns=class{phase="GROUNDED";time=0;impactSpeed=0;liftoffElapsed=0;dipScale=1;maxDip=Number.POSITIVE_INFINITY;stopLean=0;landingDuration=0;contactFlex=0;crouchScale=1;carry={hip:0,arm:0,lean:0};profile;config;constructor(t){this.config=t,this.profile=_e(t,{speed:0})}reset(){this.phase="GROUNDED",this.time=0,this.impactSpeed=0,this.carry.hip=0,this.carry.arm=0,this.carry.lean=0}request(t=Number.NaN,e){return this.phase!=="GROUNDED"&&this.phase!=="LANDING"?!1:(this.preparation=t,this.carry.hip=this.hipOffset(),this.carry.arm=this.armForward(),this.carry.lean=this.lean(),this.profile=e??_e(this.config,{speed:0,stride:t>0}),this.stopLean=0,this.phase="TAKEOFF",this.time=0,!0)}update(t,e,n=!1){let i=this.phase==="LANDING"&&n?Math.max(1,this.landingDuration/Rm):1;switch(this.time+=t*i,this.phase){case"TAKEOFF":return this.time>=this.takeoffTime()?(this.liftoffElapsed=this.time-this.takeoffTime(),this.enter("AIRBORNE"),"liftoff"):null;case"AIRBORNE":return e.airborne?null:(this.contactFlex=this.airFlex(),this.impactSpeed=e.landingSpeed,this.landingDuration=this.profile.stride?this.profile.landingTime:$r(this.config,this.impactSpeed),this.enter("LANDING"),this.time=e.timeSinceLanding,"landed");case"LANDING":return this.time>=this.landingDuration&&this.enter("GROUNDED"),null;default:return null}}hipOffset(){let t=this.config,e=this.profile;if(this.phase==="TAKEOFF"&&this.standing){let n=e.crouch*this.crouchScale;return(this.time<e.descentTime?-n*Mt(this.time/e.descentTime):-n*(1-Math.min((this.time-e.descentTime)/e.pushTime,1)**2))+this.carried("hip")}if(this.phase==="TAKEOFF"){let n=this.progress(this.takeoffTime());return-e.vy*this.takeoffTime()*n*n*(1-n)*this.crouchScale+this.carried("hip")}return this.phase==="LANDING"?-(Math.min(t.maxLandingDip,t.landingAbsorb*this.impactSpeed,Math.max(this.maxDip-this.contactFlex,0))*this.dipScale)*this.landingCurve()-this.contactFlex*(1-Mt(this.progress(this.landingDuration))):-this.airFlex()}airFlex(){if(this.phase!=="AIRBORNE")return 0;let t=this.profile;return t.preflex*Mt((this.time-(t.flight-t.landingPrep))/t.landingPrep)}toeOff(){if(this.phase==="TAKEOFF"&&this.standing){let t=this.profile;return Mt((this.time-t.descentTime-yl*t.pushTime)/((1-yl)*t.pushTime))}if(this.phase==="TAKEOFF"){let t=Math.min(Math.max((this.progress(this.takeoffTime())-.5)/.5,0),1);return t*t*(3-2*t)}return this.phase==="AIRBORNE"&&this.time===0?1:0}armForward(){if(this.standing)return this.phase==="TAKEOFF"?this.carried("arm"):0;switch(this.phase){case"TAKEOFF":return-this.profile.armBack*Math.sin(Math.PI*this.progress(this.takeoffTime()))+this.carried("arm");case"AIRBORNE":return this.profile.armForward*Math.sin(Math.PI*Math.min(this.time/this.profile.armAirTime,1));case"LANDING":return this.profile.stride?this.profile.armLanding*this.landingCurve():0;default:return 0}}armSpread(){return this.phase==="LANDING"?this.profile.armSpread*this.landingCurve():0}armReach(){let t=this.profile;if(this.phase==="LANDING"&&!t.stride&&!this.standing)return t.armLanding*this.landingCurve();if(!this.standing)return 0;switch(this.phase){case"TAKEOFF":{let e=Tm*t.descentTime;return this.time<e?-t.armBack*Mt(this.time/e):-t.armBack+(t.armUp+t.armBack)*Mt((this.time-e)/(t.takeoffTime-e))}case"AIRBORNE":return t.armUp+(t.armForward-t.armUp)*Mt((this.time-xl*t.flight)/((1-xl)*t.flight));case"LANDING":return t.armForward*(1-Mt(this.progress(this.landingDuration)))+t.armLanding*this.landingCurve();default:return 0}}lean(){let t=this.profile;if(this.phase==="TAKEOFF"&&this.standing)return(this.time<t.descentTime?t.lean*Mt(this.time/t.descentTime):t.lean+(t.leanTakeoff-t.lean)*Mt((this.time-t.descentTime)/t.pushTime))+this.carried("lean");if(this.phase==="AIRBORNE"){let e=t.flight/2;return(this.standing?t.leanTakeoff*(1-Mt(this.time/e)):0)+t.airLean*Mt((this.time-e)/e)}if(this.phase==="TAKEOFF")return this.profile.lean*Math.sin(Math.PI*this.progress(this.takeoffTime()))+this.carried("lean");if(this.phase==="LANDING"){let e=1-Mt(this.progress(this.landingDuration));return(Math.min(15,4*this.impactSpeed)*Am+this.stopLean)*this.landingCurve()+t.airLean*e}return 0}gaze(){let t=this.profile;return this.phase==="AIRBORNE"?t.gaze*Mt(this.time/t.flight):this.phase==="LANDING"?t.gaze*(1-Mt(this.progress(this.landingDuration))):0}landingRoll(){return this.phase==="AIRBORNE"?this.profile.landingRoll:this.phase!=="LANDING"?0:this.profile.landingRoll*(1-Mt(this.time/(Em*this.landingDuration)))}get takeoffProgress(){return this.phase==="TAKEOFF"?this.progress(this.takeoffTime()):0}landingCurve(){return Math.sin(Math.PI*Math.pow(this.progress(this.landingDuration),.6))}get standingTakeoff(){return this.profile.standing&&!(this.preparation>0)}get standing(){return this.standingTakeoff}takeoffTime(){return this.preparation>0?this.preparation:this.profile.takeoffTime}preparation=Number.NaN;carried(t){let e=this.progress(this.takeoffTime());return this.carry[t]*(1-e*e*(3-2*e))}progress(t){return Math.min(Math.max(this.time/t,0),1)}enter(t){this.phase=t,this.time=0}};var Im=5,Nm=3,Pm=1e3,Lm=96,Cm=.8*Math.PI,is=class{origin=new m;direction=new m(0,0,1);center=new m;turn=0;radius=0;treads=[];count=0;hit=pt();probe=new m;offset=new m;castHeight=0;castDepth=0;edgeHeight=0;holeHeight=0;sampleU=[];sampleHeight=[];sampleFirm=[];pieces=[];tread;setPath(t,e,n=null){if(this.origin.set(t.x,0,t.z),this.direction.set(e.x,0,e.z).normalize(),this.turn=0,!n)return;this.center.set(n.x,0,n.z);let i=this.offset.subVectors(this.origin,this.center);this.radius=i.length(),!(this.radius<1e-6)&&(this.turn=this.direction.z*-i.x-this.direction.x*-i.z>=0?1:-1,this.tangent(0,this.direction))}sample(t,e,n,i,s,r,o,a,l=Number.NEGATIVE_INFINITY,c=0){if(this.turn!==0){let b=Cm*this.radius;e=Math.max(e,-b),n=Math.min(n,b)}this.castHeight=o,this.castDepth=a,this.count=0,this.edgeHeight=s;let h=Math.min(Math.max(Math.ceil((n-e)/i),1),Lm-1),u=(n-e)/h;this.holeHeight=r-Pm;let p=this.heightAt(t,e,r),f=Number.isFinite(p)?p:r,g=this.sampleU,x=this.sampleHeight,y=this.sampleFirm;g.length=x.length=y.length=0,g.push(e),y.push(Number.isFinite(p)&&this.hit.normal.y>=l),Number.isFinite(p)||(p=this.holeHeight),x.push(p),this.tread=this.addTread(e,p,!1);for(let b=1;b<=h;b++){let _=e+b*u,S=Math.max(f,r),v=this.heightAt(t,_,S),M=!Number.isFinite(v);g.push(_),y.push(!M&&this.hit.normal.y>=l),M&&(v=this.holeHeight),x.push(v),this.span(t,_-u,p,_,v,Math.max(S,v),0),p=v,M||(f=v)}l>-1&&this.firmTreads(c)}firmTreads(t){let e=this.sampleU,n=this.sampleHeight,i=this.sampleFirm,s=e.length,r=f=>f>0&&f<s-1&&!i[f]&&n[f]>this.holeHeight,o=!1;for(let f=1;f<s-1&&!o;f++)o=r(f);if(!o)return;let a=this.pieces,l=0,c=(f,g,x,y,b,_,S,v)=>{a.length<=l&&a.push({start:0,end:0,startHeight:0,endHeight:0,low:0,startEdge:!1,endEdge:!1,kind:0,unstandable:!1});let M=a[l++];M.start=f,M.end=g,M.startHeight=x,M.endHeight=y,M.low=b,M.startEdge=_,M.endEdge=S,M.kind=v,M.unstandable=v!==0},h=0;for(let f=0;f<this.count;f++){let g=this.treads[f];if(this.hole(g)){c(g.start,g.end,g.startHeight,g.endHeight,this.holeHeight,g.startEdge,g.endEdge,2);continue}let x=g.start,y=g.startHeight;for(;h<s&&e[h]<g.start;)h++;for(;h<s&&e[h]<=g.end;){if(!r(h)){h++;continue}let b=n[h],_=h;for(;_+1<s&&e[_+1]<=g.end&&r(_+1);)b=Math.min(b,n[++_]);let S=e[h-1]>=g.start,v=_+1<s&&e[_+1]<=g.end,M=S?e[h-1]:g.start,T=S?n[h-1]:g.startHeight,A=v?e[_+1]:g.end,I=v?n[_+1]:g.endHeight;M>x&&c(x,M,y,T,Math.min(y,T),x===g.start&&g.startEdge,!1,0),c(M,A,T,I,Math.min(b,T,I),M===g.start&&g.startEdge,A===g.end&&g.endEdge,1),x=A,y=I,h=_+1}g.end>x&&c(x,g.end,y,g.endHeight,Math.min(y,g.endHeight),x===g.start&&g.startEdge,g.endEdge,0)}for(let f=1;f<l-1;f++){let g=a[f];!g.unstandable&&g.end-g.start<t&&a[f-1].unstandable&&a[f+1].unstandable&&(g.unstandable=!0)}this.count=0;let u=null,p=f=>{if(u&&f.kind!==2&&!this.hole(u)&&!f.startEdge&&!u.endEdge&&u.end===f.start){u.end=f.end,u.endHeight=f.endHeight,u.endEdge=f.endEdge;return}let g=this.addTread(f.start,f.startHeight,f.startEdge);g.end=f.end,g.endHeight=f.endHeight,g.endEdge=f.endEdge,u=g};for(let f=0;f<l;f++){if(!a[f].unstandable){p(a[f]);continue}let g=f,x=a[f].low,y=a[f].kind===1;for(;g+1<l&&a[g+1].unstandable;)g++,x=Math.min(x,a[g].low),a[g].kind===1&&(y=!0);let b=f>0&&g<l-1?Math.min(a[f-1].endHeight,a[g+1].startHeight):Number.NEGATIVE_INFINITY;if(y&&x<b-this.edgeHeight){u&&(u.endEdge=!0);let _=this.addTread(a[f].start,x,!0);_.end=a[g].end,_.endEdge=!0,a[g+1].startEdge=!0,u=_}else for(let _=f;_<=g;_++)p(a[_]);f=g}}span(t,e,n,i,s,r,o){if(Math.abs(s-n)<this.edgeHeight){this.tread.end=i,this.tread.endHeight=s;return}let a=e,l=i,c=n,h=s;for(let f=0;f<Im;f++){let g=(a+l)/2,x=this.heightAt(t,g,r);if(Number.isFinite(x)||(x=this.holeHeight),(x<Math.min(n,s)-this.edgeHeight||x>Math.max(n,s)+this.edgeHeight)&&o<Nm){this.span(t,a,c,g,x,r,o+1),this.span(t,g,x,l,s,r,o+1);return}Math.abs(x-n)<Math.abs(x-s)?(a=g,c=x):(l=g,h=x)}let u=this.tread;if(Math.abs(h-c)<this.edgeHeight/2){u.end=i,u.endHeight=s;return}let p=(a+l)/2;u.end=p,u.endHeight=c,u.endEdge=!0,this.tread=this.addTread(p,s,!0)}markGaps(t,e=0,n=0,i=0,s=Number.POSITIVE_INFINITY){for(let r=1;r<this.count-1;r++){let o=this.treads[r],a=this.treads[r-1].endHeight,l=this.treads[r+1].startHeight,c=Math.max(o.startHeight,o.endHeight),h=c+this.edgeHeight;o.gap=o.end-o.start<t&&a>=h&&l>=h;let u=a-c>i||a-c>s&&l-c>s;o.cross=!o.gap&&o.end-o.start<=e&&u&&l-a<=n&&a-l<=i,o.cross&&(o.gap=!0)}}get edges(){return Math.max(this.count-1,0)}along(t){if(this.turn===0)return(t.x-this.origin.x)*this.direction.x+(t.z-this.origin.z)*this.direction.z;let e=this.origin.x-this.center.x,n=this.origin.z-this.center.z,i=t.x-this.center.x,s=t.z-this.center.z;return this.turn*Math.atan2(n*i-e*s,e*i+n*s)*this.radius}point(t,e){return this.moveAlong(this.origin,t,e)}moveAlong(t,e,n){let i=e-this.along(t);if(this.turn===0)return n.set(t.x,0,t.z).addScaledVector(this.direction,i);let s=bl(this.offset.set(t.x-this.center.x,0,t.z-this.center.z),this.turn*i/this.radius);return n.copy(this.center).add(s)}tangent(t,e){if(this.turn===0)return e.copy(this.direction);let n=bl(this.offset.subVectors(this.origin,this.center),this.turn*t/this.radius);return e.set(this.turn*n.z,0,-this.turn*n.x).normalize()}pathScale(t){return this.turn===0?1:Math.hypot(t.x-this.center.x,t.z-this.center.z)/this.radius}shift(t){this.origin.x+=t.x,this.origin.z+=t.z,this.center.x+=t.x,this.center.z+=t.z,this.shiftHeights(t.y)}truncate(t){this.count=Math.min(this.count,t),this.count>0&&(this.treads[this.count-1].endEdge=!1)}dropFirst(t){if(!(t<=0)){t=Math.min(t,this.count);for(let e=0;e<this.count-t;e++){let n=this.treads[e+t];this.treads[e+t]=this.treads[e],this.treads[e]=n}this.count-=t,this.count>0&&(this.treads[0].startEdge=!1)}}shiftHeights(t){for(let e=0;e<this.count;e++)this.treads[e].startHeight+=t,this.treads[e].endHeight+=t}treadIndex(t){for(let e=0;e<this.count;e++){let n=this.treads[e];if(t>=n.start&&t<=n.end)return e}return-1}height(t){let e=this.treadIndex(t);return e<0?Number.NEGATIVE_INFINITY:Tt(this.treads[e],t)}maxHeight(t,e){let n=Math.min(t,e),i=Math.max(t,e),s=Number.NEGATIVE_INFINITY;for(let r=0;r<this.count;r++){let o=this.treads[r];o.end<n||o.start>i||(s=Math.max(s,Tt(o,Math.max(n,o.start)),Tt(o,Math.min(i,o.end))))}return s}line(t,e){if(this.count===0||t<this.treads[0].start||t>this.treads[this.count-1].end)return Number.NaN;let n=Number.NaN,i=Number.NaN;for(let s=0;s<this.count;s++){let r=this.treads[s];if(r.gap||this.hole(r))continue;let o=r.end-r.start<2*e&&r.startEdge&&r.endEdge,a=o?(r.start+r.end)/2:r.startEdge?Math.min(r.start+e,r.end):r.start,l=o?a:r.endEdge?Math.max(r.end-e,a):r.end,c=Tt(r,a);if(t<=a)return Number.isNaN(n)?c:i+(c-i)*(t-n)/(a-n);if(t<=l)return Tt(r,t);n=l,i=Tt(r,l)}return i}hole(t){return t.startHeight<=this.holeHeight&&t.endHeight<=this.holeHeight}addTread(t,e,n){this.treads.length<=this.count&&this.treads.push({start:0,end:0,startHeight:0,endHeight:0,startEdge:!1,endEdge:!1,gap:!1,cross:!1});let i=this.treads[this.count++];return i.start=t,i.end=t,i.startHeight=e,i.endHeight=e,i.startEdge=n,i.endEdge=!1,i.gap=!1,i.cross=!1,i}heightAt(t,e,n){let i=this.point(e,this.probe);return i.y=n+this.castHeight,t.castDown(i,this.castHeight+this.castDepth,this.hit)?this.hit.point.y:Number.NEGATIVE_INFINITY}};function bl(d,t){let e=Math.cos(t),n=Math.sin(t);return d.set(d.x*e+d.z*n,0,-d.x*n+d.z*e)}function Tt(d,t){let e=d.end-d.start;return e<=1e-9?d.startHeight:d.startHeight+(d.endHeight-d.startHeight)*(t-d.start)/e}var Fm=.12,_l=.25,hn=.1,Dm=.05,Om=.75,Um=.9,Bm=.3,zm=.35,Vm=1,km=1,vl=.5,Hm=.5,Gm=.3,ss=2,Wm=4,Dn=8,rs=1.5,le=3,Sl=2,qm=1,un=.5,Xm=1,Ml=.005,Zr=5,Ym=.2,wl=.02,Jm=.5,Qr=Math.cos(5*Math.PI/180),Km=2,to=Math.cos(10*Math.PI/180),Al=1.25,jm=.3,$m=Math.sin(15*Math.PI/180),Zm=.25,Qm=.25,tg=3,Tl=.1,eg=16,El=Math.cos(35*Math.PI/180),ng=Math.cos(50*Math.PI/180),ig=.5,sg=1,rg=1,og=.4,os=.25,On=.1,ag=8,lg=2,Rl=.5,cg=.5,hg=1.5,ug=.6,dg=.5,Il=1.35,eo=2,pg=.4,as=class{profile=new is;active=!1;blend=0;level=!1;run=0;wall=new m(Number.NaN,0,0);wallNormal=new m;wallFrom=0;wallTo=0;wallBeyond=Number.NEGATIVE_INFINITY;wallGap=Number.POSITIVE_INFINITY;wallFar=Number.NaN;wallJump=Number.POSITIVE_INFINITY;wallJumpFar=Number.NaN;gapWait=!1;crossHeld=!1;gapCrossing=!1;leaping=!1;gapStretch=1;speed=0;config;detector;gapFar=Number.NaN;footLength;firmCandidates=[];hit=pt();tmp=new m;dir=new m;edge=new m;foundAt=new m;steepPoint=new m(Number.NaN,0,0);steepDirection=new m;aheadSlope=0;relook=!1;checked=new m;walls=Array.from({length:le},()=>({point:new m(Number.NaN,0,0),normal:new m,from:0,to:0,beyond:Number.NEGATIVE_INFINITY,gap:Number.POSITIVE_INFINITY,far:Number.NaN,jump:Number.POSITIVE_INFINITY,jumpFar:Number.NaN}));lookedAt=new m(Number.NaN,0,0);scannedAt=new m(Number.NaN,0,0);lookedDirection=new m;extent;constructor(t,e,n,i=null){this.detector=t,this.config=e,this.footLength=n,this.extent=i}get edgeHeight(){return Fm*this.footLength}get heelBack(){return this.extent?this.extent.back:Bm*this.footLength}get toeFront(){return this.extent?this.extent.front:(1+zm)*this.footLength}get gapReach(){let t=hn*this.footLength;return this.gapWidth+2*t+this.toeFront+this.heelBack+og*this.footLength}setMotion(t,e){this.gapStretch=1+(Il-1)*t,this.speed=e}get gapWaitSpeed(){return pg*this.config.walkSpeed}get jumpWidth(){let t=this.config,e=Math.max(t.maxGapJumpRun,t.maxGapJump),n=Math.min(Math.max((this.speed-t.walkSpeed)/Math.max(t.jogSpeed-t.walkSpeed,1e-6),0),1),i=t.maxGapJump+(e-t.maxGapJump)*n;return i>0?i+Tl*this.footLength:0}gapJump(t,e,n,i){return this.gapAhead(t,e,n,this.toeFront+this.heelBack+sg*this.footLength,i,!0)}gapAhead(t,e,n,i,s,r=!1){if(!(this.jumpWidth>0))return!1;for(let o=0;o<le;o++){if(!this.load(o)||!Number.isFinite(this.wallJump)||Number.isNaN(this.wallJumpFar))continue;let a=this.wallNormal,l=e.x*a.x+e.z*a.z;if(l<(r?ng:El))continue;let c=(this.wall.x-t.x)*a.x+(this.wall.z-t.z)*a.z,h=c/l,u=r?this.heelBack:Math.max(this.heelBack,ig*this.wallJump);if(c<-u||(r?c:h)>i||!this.alongWall(t.x+e.x*h,t.z+e.z*h))continue;let p=this.wallJump/l,f=this.wallJumpFar-n;if(!(p>this.jumpWidth||f>this.config.maxStepUp||f<-eo*this.config.maxStepDown)&&!(!r&&!this.crossHeld&&p<=this.gapWidth&&this.passable(f)))return s.edge=h,s.width=p,s.far=this.wallJumpFar,!0}return!1}get gapWidth(){let t=this.config.maxGapStep;return t>0?t+Tl*this.footLength:0}reset(){this.blend=0,this.clearProfile(),this.wall.x=Number.NaN,this.steepPoint.x=Number.NaN;for(let t of this.walls)t.point.x=Number.NaN;this.lookedAt.x=Number.NaN,this.scannedAt.x=Number.NaN,this.gapWait=!1,this.crossHeld=!1,this.gapCrossing=!1,this.leaping=!1}update(t){let e=t/Gm;this.blend=Math.min(Math.max(this.blend+(this.active&&!this.level?e:-e),0),1)}shift(t){this.profile.shift(t),this.wall.add(t);for(let e of this.walls)e.point.add(t);this.lookedAt.add(t),this.scannedAt.add(t)}wallAhead(t,e,n=0,i=t.y){let s=Number.POSITIVE_INFINITY;for(let r=0;r<le;r++)this.load(r)&&(s=Math.min(s,this.aheadOfWall(t,e,n,i)));return s}stairsAhead(t){let e=this.profile;if(e.edges===0)return Number.POSITIVE_INFINITY;let n=e.along(t);for(let i=0;i<e.count;i++){let s=e.treads[i];if(!(!s.startEdge||s.gap))return s.start>n?(s.start-n)*e.pathScale(t):Number.POSITIVE_INFINITY}return Number.POSITIVE_INFINITY}slopeAhead(t,e){let n=this.lookedAt;if(Number.isNaN(n.x))return 0;let i=this.lookedDirection;return e.x*i.x+e.z*i.z<to||(n.x-t.x)*i.x+(n.z-t.z)*i.z<=0?0:this.aheadSlope}steepAhead(t,e,n=0){let i=this.steepPoint;if(Number.isNaN(i.x))return Number.POSITIVE_INFINITY;let s=this.steepDirection,r=(i.x-t.x)*s.x+(i.z-t.z)*s.z;if(r<-this.heelBack)return i.x=Number.NaN,Number.POSITIVE_INFINITY;let o=e.x*s.x+e.z*s.z;if(o<wl)return Number.POSITIVE_INFINITY;let a=r/o,l=t.x+e.x*a-i.x,c=t.z+e.z*a-i.z;return Math.hypot(l,c)>rs*this.config.stepLength?Number.POSITIVE_INFINITY:(r-n)/o}noteLedge(t,e,n){let i=un*this.footLength,s=l=>!this.passable(this.heightAt(t.x+e.x*l,t.z+e.z*l,n)-n);if(!s(i))return;let r=0,o=i;for(let l=0;l<Zr;l++){let c=(r+o)/2;s(c)?o=c:r=c}let a=(r+o)/2;this.foundAt.set(t.x+e.x*a,n,t.z+e.z*a),this.foundWall(this.foundAt,e,n)}gapLine(t,e,n,i,s){if(!(this.config.maxGapStep>0))return Number.NaN;if(this.overGap(n,i))return s;let r=this.tmp.set(n-t,0,i-e);return r.lengthSq()<1e-12?Number.NaN:(r.normalize(),this.noteLedge(this.checked.set(t,s,e),this.dir.copy(r),s),this.overGap(n,i)?s:Number.NaN)}overGap(t,e){for(let n=0;n<le;n++){if(!this.load(n)||!(this.wallGap<=this.gapWidth))continue;let i=this.wallNormal,s=(t-this.wall.x)*i.x+(e-this.wall.z)*i.z,r=hn*this.footLength;if(s>-r&&s<this.wallGap+r&&this.alongWall(t,e))return!0}return!1}wallPush(t,e,n,i=t.y){n.set(0,0,0);for(let s=0;s<le;s++){if(!this.load(s))continue;let r=this.wallNormal,o=(this.wall.x-t.x)*r.x+(this.wall.z-t.z)*r.z;o>=e||o<-this.heelBack||!this.alongWall(t.x,t.z)||this.passable(this.wallBeyond-i)||this.wallGap<=this.gapWidth||this.narrowAt(t.x+r.x*o,t.z+r.z*o,i)||(n.x-=r.x*(e-o),n.z-=r.z*(e-o))}return Math.hypot(n.x,n.z)}aheadOfWall(t,e,n,i){if(Number.isNaN(this.wall.x)||this.passable(this.wallBeyond-i))return Number.POSITIVE_INFINITY;let s=this.wallNormal,r=e.x*s.x+e.z*s.z;if(r<wl||this.wallGap<=this.gapWidth*r&&!this.crossHeld||this.leaping&&this.wallJump<=this.jumpWidth*r)return Number.POSITIVE_INFINITY;let o=(this.wall.x-t.x)*s.x+(this.wall.z-t.z)*s.z;if(o<-this.heelBack)return Number.POSITIVE_INFINITY;let a=o/r,l=t.x+e.x*a,c=t.z+e.z*a;return!this.alongWall(l,c)||this.gapAt(l,c,i)?Number.POSITIVE_INFINITY:n>o&&this.narrowAt(l,c,i)?r<$m?Number.POSITIVE_INFINITY:(o-Math.min(n,Zm*this.footLength))/r:(o-n)/r}narrowAt(t,e,n){let i=this.config.narrowWidth;if(!(i>0))return!1;let s=this.wallNormal,r=(this.wall.x-t)*s.x+(this.wall.z-e)*s.z-i;return this.heightAt(t+s.x*r,e+s.z*r,n)<n-Fe*this.config.stepLength}gapAt(t,e,n){let i=this.wallNormal,s=(this.wall.x-t)*i.x+(this.wall.z-e)*i.z+jm*this.footLength,r=this.heightAt(t+i.x*s,e+i.z*s,n);return Number.isFinite(this.wallJump)&&this.hit.normal.y<this.steepCos?!1:this.passable(r-n)}gapAcross(t,e,n,i,s,r=this.config.maxStepDown){this.gapFar=Number.NaN;let o=Math.max(this.gapWidth,this.jumpWidth);if(!(o>0))return Number.POSITIVE_INFINITY;let a=p=>{let f=this.heightAt(t+n*p,e+i*p,s)-s;return f<=this.config.maxStepUp&&f>=-r&&this.hit.normal.y>=this.steepCos},l=un*this.footLength;if(l>o||a(l))return Number.POSITIVE_INFINITY;let c=Math.max(Qm*this.footLength,o/eg),h=Number.NaN;for(let p=l+c;;p+=c){let f=Math.min(p,o);if(a(f)){h=f;break}if(l=f,f>=o)return Number.POSITIVE_INFINITY}for(let p=0;p<tg;p++){let f=(l+h)/2;a(f)?h=f:l=f}let u=h+this.heelBack+this.toeFront;return a(u)?(this.gapFar=this.heightAt(t+n*u,e+i*u,s),h):Number.POSITIVE_INFINITY}load(t){let e=this.walls[t];return Number.isNaN(e.point.x)?!1:(this.wall.copy(e.point),this.wallNormal.copy(e.normal),this.wallFrom=e.from,this.wallTo=e.to,this.wallBeyond=e.beyond,this.wallGap=e.gap,this.wallFar=e.far,this.wallJump=e.jump,this.wallJumpFar=e.jumpFar,!0)}store(t){let e=this.walls[t];e.point.copy(this.wall),e.normal.copy(this.wallNormal),e.from=this.wallFrom,e.to=this.wallTo,e.beyond=this.wallBeyond,e.gap=this.wallGap,e.far=this.wallFar,e.jump=this.wallJump,e.jumpFar=this.wallJumpFar}alongWall(t,e){let n=this.wallNormal,i=(t-this.wall.x)*n.z-(e-this.wall.z)*n.x,s=rs*this.config.stepLength,r=this.wallFrom<=-s?-Sl*s:this.wallFrom,o=this.wallTo>=s?Sl*s:this.wallTo;return i>=r&&i<=o}groundHeight(t,e){let n=this.profile;if(n.edges===0)return e;let i=n.along(t),s=n.treadIndex(i),r=s>=0&&n.treads[s].cross;if(this.blend<=0&&!r)return e;let o=n.line(i,vl*this.config.stepLength);if(Number.isNaN(o))return e;let a=r?1:this.blend;return Number.isNaN(e)?o:e+(o-e)*a}slope(t,e){let n=this.profile;if(this.blend<=0||n.edges===0)return 0;let i=vl*this.config.stepLength,s=n.along(t),r=Hm*this.footLength,o=n.line(s-r,i),a=n.line(s+r,i);if(Number.isNaN(o)||Number.isNaN(a))return 0;let l=n.tangent(s,this.dir),c=e.x*l.x+e.z*l.z;return(a-o)/(2*r)*c*this.blend/n.pathScale(t)}planLanding(t,e,n,i,s,r,o,a,l,c=!0,h=0,u=0,p=h){let f=this.edgeHeight,g=Km*this.config.stepLength+h+Al*u;for(let W=0;W<le;W++){let B=this.walls[W];Math.hypot(e.x-B.point.x,e.z-B.point.z)>g?B.point.x=Number.NaN:c&&this.load(W)&&(this.followWall(e,n),this.store(W))}if(!this.active&&!this.levelChange(e,n,i,s,o,f,c)&&!this.crossesGap(e,i))return c&&this.lookFarAhead(e,n,o,h,u),this.keepOffWall(e,i,l,n);let x=this.config,y=this.profile,b=0,_=0,S=0,v=W=>{y.setPath(W?i:t,this.horizontal(o),W),b=y.along(t),_=y.along(e),S=y.along(i);let B=Math.min(b,_)-Vm*x.stepLength,J=this.gapWidth>0?_+this.gapReach+this.toeFront:Number.NEGATIVE_INFINITY,et=Math.max(Math.max(S,_)+this.toeFront+km*x.stepLength,_+p,J);if(y.sample(this.detector,B,et,_l*this.footLength,f,t.y-r,x.groundProbeHeight,x.groundProbeDepth,c?this.steepCos:Number.NEGATIVE_INFINITY,this.toeFront+this.heelBack),y.markGaps(this.toeFront,this.gapWidth,x.maxStepUp,x.maxStepDown,On*x.stepLength),W){let lt=Math.min(b,_),gt=Math.max(b,_);for(let Me=0;Me<y.count;Me++){let dn=y.treads[Me];dn.cross&&(dn.start<lt||dn.end>gt)&&(dn.cross=dn.gap=!1)}}};if(v(a),a&&this.gapWidth>0&&this.dropAhead(_)&&(v(null),this.crossAhead(_)||v(a)),this.active=y.edges>0,this.run=0,!this.active){let W=this.horizontal(o),B=W.x*this.lookedDirection.x+W.z*this.lookedDirection.z<to;return c&&B&&this.lookFarAhead(e,n,o,h,u),!1}let M=this.stanceTread(_,n);if(M<0)return this.clearProfile(),!1;let T=Tt(y.treads[M],_),A=0;for(let W=M-1,B=M;W>=0;W--){let J=y.treads[W];if(!J.gap){if(!this.passable(J.endHeight-y.treads[B].startHeight)){A=B;break}B=W}}let I=y.count,w=-1,P=1;for(let W=A,B=-1;W<y.count;W++){let J=y.treads[W];if(J.gap)continue;let et=B>=0?y.treads[B].endHeight:T,lt=W===y.count-1&&J.end-J.start<this.toeFront;if(B>=0&&!lt&&!this.passable(J.startHeight-et)&&W>M){let gt=y.point(J.start,this.foundAt);gt.y=Tt(J,(J.start+J.end)/2);let Me=y.tangent(J.start,this.dir);this.foundWall(gt,Me,et),J.startHeight<et&&(this.crossHeld=!0),P=Math.max(Me.x*this.wallNormal.x+Me.z*this.wallNormal.z,Ym),I=W,w=B;break}B=W}let D=hn*this.footLength,L=0,C=0,N=W=>{let B=y.treads[W];return L=B.startEdge?B.start+D+Math.min(this.heelBack,Math.max(B.end-B.start-2*D-this.toeFront,0)):Number.NEGATIVE_INFINITY,C=B.endEdge?W===w?Math.max(B.end-(D+this.toeFront)/P,Math.min(_,B.end-D-this.toeFront)):B.end-D-this.toeFront:Number.POSITIVE_INFINITY,L<=C},R=S-_,U=_+Math.max(this.gapReach,R*this.gapStretch),E=!1,O=Number.NaN,z=-1;for(let W=A;W<I;W++){let B=y.treads[W];if(B.cross&&B.start>_&&(E=!0),B.gap)continue;let J=Tt(B,(B.start+B.end)/2);if(N(W)&&E&&(C=Math.min(C,U)),L<=C){let et=Math.min(Math.max(S,L),C);if((Number.isNaN(O)||Math.abs(et-S)<Math.abs(O-S))&&(O=et,z=W),B.start>_&&Math.abs(J-T)>=f)break}}let q=z>=0?y.treads[z]:void 0,it=q!==void 0&&Math.abs(Tt(q,O)-n)<f;if(q&&it&&R>Dm*x.stepLength&&q.end-q.start<Om*x.stepLength)for(let W=z+1;W<I;W++){let B=y.treads[W];if(B.cross)break;if(!B.gap){Math.abs(Tt(B,(B.start+B.end)/2)-n)>=f&&N(W)&&L-_<=Um*x.stepLength&&(O=Math.min(Math.max(S,L),C),z=W);break}}let H=z+2;if(this.gapWait=!1,z>=0&&H<I&&y.treads[z+1].cross&&O<S&&R>os*x.stepLength){let W=Math.max(O-_,1e-6),B=N(H)&&L<=U,J=B&&Math.abs(Math.log((L-_)/R))<=Math.abs(Math.log(W/R));if(B||(this.crossHeld=!0),!J&&2*R-W>U-_){let et=this.speed,lt=this.gapWaitSpeed;J=(et>lt?(et*et-lt*lt)/(2*x.deceleration)+et*x.speedEasing/2:0)>y.treads[z].end-_&&N(H)&&L-_<=R*Il,this.gapWait=!J}J&&(O=L,z=H,this.crossHeld=!1)}this.gapCrossing=!1;for(let W=M+1;W<z;W++)y.treads[W].cross&&(this.gapCrossing=!0);z>=0&&z+1<y.count&&y.treads[z+1].cross&&O<S&&(this.gapCrossing=!0),I<y.count&&y.truncate(I);let k=y.pathScale(this.tmp.addVectors(t,e).multiplyScalar(.5)),V=Number.NaN;for(let W=M;W<y.count;W++){let B=y.treads[W];if(B.gap)continue;let J=(B.start-V)*k;J<2*x.stepLength&&(this.run===0||J<this.run)&&(this.run=J),V=B.startEdge?B.start:Number.NaN}let Q=z>=0&&Math.abs(O-S)>=1e-4*this.footLength;return Q&&(y.moveAlong(i,O,l),l.y=Tt(y.treads[z],O)+r),y.dropFirst(A),this.keepOffWall(e,Q?l:i,l,n)&&(Q=!0),Q}crossDip(t,e,n,i,s,r,o){let a=this.gapWidth,l=this.config;if(!(a>0))return!1;let c=On*l.stepLength,h=i.y-s;if(!(n-h>c))return!1;let u=this.horizontal(r),p=u.x,f=u.z,g=(i.x-t.x)*p+(i.z-t.z)*f;if(!(g>os*l.stepLength))return!1;let x=(e.x-t.x)*p+(e.z-t.z)*f,y=a/ag,b=E=>this.heightAt(i.x+p*E,i.z+f*E,n),_=Math.max(h+c,n-lg*c),S=E=>E>=_&&this.passable(E-n),v=Math.tan(Math.min(l.maxSlope,89)*Math.PI/180),M=Number.NaN;for(let E=1;E*y<=a+y+1e-9;E++)if(S(b(E*y))){M=E*y;break}if(Number.isNaN(M))return!1;let T=-g,A=b(-y);for(let E=1;(E+1)*y<g;E++){let O=b(-(E+1)*y);if(A>=h+c&&Math.abs(O-A)<=v*y){T=-E*y;break}A=O}let I=T+y/2,w=M-y/2;if(w-I>a)return!1;let P=hn*this.footLength;if(!S(b(w+this.heelBack+this.toeFront+P)))return!1;let D=g+I-this.toeFront-P,L=g+w+this.heelBack+P,C=Math.max(this.gapReach,(g-x)*this.gapStretch),N=D>os*l.stepLength,R=L-x<=C,U;if(N&&R)U=Math.abs(Math.log(L/g))<=Math.abs(Math.log(D/g))?L:D;else if(R)U=L;else if(D>0)U=D;else return!1;return o.set(i.x+p*(U-g),n+s,i.z+f*(U-g)),!0}firmLanding(t,e,n,i,s,r,o,a,l=null){let c=this.config;if(!s.grounded)return!1;let h=!this.passable(s.hit.point.y-n),u=dg*this.gapReach,p=(C,N)=>{if(!l||Math.hypot(l.x-C,l.z-N)<=u)return!0;let R=C-e.x,U=N-e.z,E=((l.x-e.x)*R+(l.z-e.z)*U)/(R*R+U*U);return E>0&&E<1},f=l!==null&&this.offGround(l.x,l.z,n),g=f&&!p(i.x,i.z),x=h||g;if(!(c.maxSlope<90)&&!x)return!1;let y=c.maxSlope<90?Math.cos(c.maxSlope*Math.PI/180):0,b=s.hit.normal.y<y;if(!b&&!x||Math.hypot(s.rayOrigin.x-i.x,s.rayOrigin.z-i.z)>this.footLength)return!1;let _=this.horizontal(o),S=_.x,v=_.z,M=(i.x-t.x)*S+(i.z-t.z)*v;if(!x&&!(M>os*c.stepLength))return!1;let T=Rl*this.footLength,A=Math.max(this.gapReach,Math.hypot(i.x-e.x,i.z-e.z)*this.gapStretch),I=x?A:Math.max(M,0),w=ug*this.footLength,P=this.firmCandidates;P.length=0;let D=x?Math.ceil(A/T):Math.round(cg/Rl);for(let C=-Math.floor(I/T);C*T<=A;C++)for(let N=-D;N<=D;N++)C===0&&N===0||P.push({s:C*T,l:N*T,cost:Math.abs(C*T)+hg*Math.abs(N*T)});P.sort((C,N)=>C.cost-N.cost);let L=(C,N)=>{let R=this.heightAt(C,N,n);return Number.isFinite(R)&&this.hit.normal.y>=y&&this.passable(R-n)};for(let C of f?b||h?[!0,!1]:[!0]:[!1])for(let{s:N,l:R}of P){let U=i.x+S*N-v*R,E=i.z+v*N+S*R,O=Math.hypot(U-e.x,E-e.z);if(!(O>A||O<w||C&&!p(U,E))&&!(!L(U,E)||!L(U-S*this.heelBack,E-v*this.heelBack)||!L(U+S*this.toeFront,E+v*this.toeFront)))return a.set(U,n+r,E),!0}return!1}keepOffWall(t,e,n,i){let s=!1,r=this.checked.copy(e);for(let o=0;o<le;o++)this.load(o)&&this.keepOffOneWall(t,r,n,i)&&(r.copy(n),s=!0);return s}keepOffOneWall(t,e,n,i){if(Number.isNaN(this.wall.x)||this.passable(this.wallBeyond-i)||this.wallGap<=this.gapWidth)return!1;let s=this.wallNormal,r=this.wall;if((r.x-t.x)*s.x+(r.z-t.z)*s.z<=0)return!1;let o=(r.x-e.x)*s.x+(r.z-e.z)*s.z,a=hn*this.footLength+this.toeFront;return o>=a||o<-a||!this.alongWall(e.x,e.z)||this.gapAt(e.x,e.z,i)||this.narrowAt(e.x,e.z,i)?!1:(n.copy(e),n.x-=s.x*(a-o),n.z-=s.z*(a-o),!0)}crossesGap(t,e){let n=this.horizontal(this.tmp.subVectors(e,t));for(let i=0;i<le;i++){if(!this.load(i)||!(this.wallGap<=this.gapWidth))continue;let s=this.wallNormal,r=(this.wall.x-t.x)*s.x+(this.wall.z-t.z)*s.z,o=this.toeFront,a=(this.wall.x-e.x-n.x*o)*s.x+(this.wall.z-e.z-n.z*o)*s.z;if(r>0&&a<0&&this.alongWall(e.x,e.z))return!0}return!1}dropAhead(t){let e=this.profile;for(let n=1;n<e.count;n++){let i=e.treads[n];if(i.end>t&&!i.cross&&e.treads[n-1].endHeight-i.startHeight>this.config.maxStepDown)return!0}return!1}crossAhead(t){let e=this.profile;for(let n=0;n<e.count;n++)if(e.treads[n].cross&&e.treads[n].end>t)return!0;return!1}clearProfile(){this.active=!1,this.gapCrossing=!1,this.gapWait=!1,this.run=0,this.profile.count=0}lookFarAhead(t,e,n,i,s){if(!(i>0))return;let r=this.horizontal(n),o=this.lookedAt.x-t.x,a=this.lookedAt.z-t.z,l=r.x*this.lookedDirection.x+r.z*this.lookedDirection.z>to;if(l&&!this.relook&&o*r.x+a*r.z>=i&&Math.abs(o*r.z-a*r.x)<ss*this.footLength)return;let c=i+Al*s;this.lookedAt.set(t.x+r.x*c,e,t.z+r.z*c),this.lookedDirection.copy(r);let h=this.heightAt(this.lookedAt.x,this.lookedAt.z,e),u=this.hit.normal.y<Qr,p=this.heightAt(t.x+r.x*c/2,t.z+r.z*c/2,e),f=this.hit.normal.y<Qr,g=(h-e)/c,x=0;if(Number.isFinite(h)&&Number.isFinite(p)){let R=[g];if(u&&R.push((h-p)/(c/2)),f&&R.push((p-e)/(c/2)),u||f)for(let U of R)Math.abs(U)>Math.abs(x)&&(x=U)}this.aheadSlope=x,this.relook=Number.isFinite(h)&&Math.abs(h-e)>.25*this.config.maxStepUp;let y=this.speed>rg*this.config.walkSpeed&&this.jumpWidth>0,b=this.scannedAt.x-t.x,_=this.scannedAt.z-t.z,S=l&&!Number.isNaN(b)&&Math.abs(b*r.z-_*r.x)<ss*this.footLength?Math.max(b*r.x+_*r.z,this.toeFront):this.toeFront;if(y?this.scannedAt.set(t.x+r.x*c,e,t.z+r.z*c):this.scannedAt.x=Number.NaN,this.passable(h-e)){y&&this.scanForGap(t,e,r,S,c);return}let v=0,M=c,T=e,A=h;for(let R=0;R<Dn;R++){let U=(v+M)/2,E=this.heightAt(t.x+r.x*U,t.z+r.z*U,e);Math.abs(E-T)<=Math.abs(E-A)?(v=U,T=E):(M=U,A=E)}let I=(v+M)/2,w=this.heightAt(t.x+r.x*(I-this.toeFront),t.z+r.z*(I-this.toeFront),e),P=this.hit.normal.y,D=this.heightAt(t.x+r.x*(I+this.toeFront),t.z+r.z*(I+this.toeFront),e),L=!this.passable(A-T)&&!this.passable(D-w),C=!1;if(!L){let R=Jm*this.config.stepLength,U=this.heightAt(t.x+r.x*(I-R),t.z+r.z*(I-R),e),E=this.hit.normal.y,O=this.heightAt(t.x+r.x*(I+R),t.z+r.z*(I+R),e),z=this.hit.normal.y;C=this.tooSteep(O-U,2*R,Math.max(P,z,E));let q=Math.min(E,z)<Qr;this.aheadSlope=q&&Number.isFinite(O-U)?(O-U)/(2*R):0}if(!L&&!C)return;this.aheadSlope=0;let N=Number.isFinite(A)?A:T;if(C){let R=Math.cos(this.config.maxSlope*Math.PI/180),U=0,E=I;for(let O=0;O<Dn;O++){let z=(U+E)/2,q=this.heightAt(t.x+r.x*z,t.z+r.z*z,e);Number.isFinite(q)&&this.hit.normal.y<R?E=z:U=z}this.steepPoint.set(t.x+r.x*U,e,t.z+r.z*U),this.steepDirection.copy(r);return}y&&this.scanForGap(t,e,r,S,I-this.toeFront),this.foundAt.set(t.x+r.x*I,N,t.z+r.z*I),this.foundWall(this.foundAt,r,T)}scanForGap(t,e,n,i,s){let r=Math.max(this.config.maxGapStep,_l*this.footLength),o=i;for(let a=i+r;a<s;a+=r){if(!this.offGround(t.x+n.x*a,t.z+n.z*a,e)){o=a;continue}let l=a;for(let h=0;h<Dn;h++){let u=(o+l)/2;this.offGround(t.x+n.x*u,t.z+n.z*u,e)?l=u:o=u}let c=(o+l)/2;this.foundAt.set(t.x+n.x*c,e,t.z+n.z*c),this.foundWall(this.foundAt,n,e);return}}foundWall(t,e,n){this.toEdge(t,e,n);let i=this.wall,s=this.wallNormal,r=-1,o=0,a=-1;for(let c=0;c<le;c++){if(!this.load(c)){r<0&&(r=c);continue}if(e.x*s.x+e.z*s.z>0&&Math.abs((t.x-i.x)*s.x+(t.z-i.z)*s.z)<un*this.footLength&&this.alongWall(t.x,t.z))return;let u=Math.hypot(t.x-i.x,t.z-i.z);u>a&&(a=u,o=c)}let l=r>=0?r:o;if(i.copy(t),s.set(e.x,0,e.z).normalize(),this.measureWall(n),this.wallBeyond=this.beyondWall(n),this.wallGap=this.gapAcross(i.x,i.z,s.x,s.z,n),this.wallFar=this.gapFar,this.wallJump=this.wallGap,this.wallJumpFar=this.wallFar,!Number.isFinite(this.wallGap)){this.wallJump=this.gapAcross(i.x,i.z,s.x,s.z,n,eo*this.config.maxStepDown),this.wallJumpFar=this.gapFar;let c=e.x*s.x+e.z*s.z,h=this.horizontal(e);if(!Number.isFinite(this.wallJump)&&c>El){let u=this.gapAcross(i.x,i.z,h.x,h.z,n,eo*this.config.maxStepDown);Number.isFinite(u)&&(this.wallJump=u*c,this.wallJumpFar=this.gapFar)}}this.store(l)}toEdge(t,e,n){let i=this.horizontal(e),s=Xm*this.footLength,r=t.x,o=t.z;if(this.offGround(r+i.x*Ml,o+i.z*Ml,n)||!this.offGround(r+i.x*s,o+i.z*s,n))return;let a=0,l=s;for(let c=0;c<Dn;c++){let h=(a+l)/2;this.offGround(r+i.x*h,o+i.z*h,n)?l=h:a=h}t.x=r+i.x*a,t.z=o+i.z*a}followWall(t,e){let n=this.wall,i=this.wallNormal;if(Number.isNaN(n.x)||(n.x-t.x)*i.x+(n.z-t.z)*i.z<=0)return;let s=rs*this.config.stepLength,r=(t.x-n.x)*i.z-(t.z-n.z)*i.x,o=r>0?this.wallTo>=s:this.wallFrom<=-s;if(Math.abs(r)<s/2||!o)return;let a=this.edgePoint(-r,e);if(!a||!this.isEdge(a.x,a.z,i.x,i.z,e))return;n.x=a.x,n.z=a.z;let l=ss*this.footLength;this.wallTo=this.edgeEnd(1,Math.max(-r,0),l,s,e),this.wallFrom=-this.edgeEnd(-1,Math.max(r,0),l,s,e),this.wallBeyond=this.beyondWall(e)}measureWall(t){let e=this.wallNormal,n=this.wall,i=ss*this.footLength,s=rs*this.config.stepLength,r=0;for(let o of[i,-i]){let a=this.edgePoint(o,t);if(!a)continue;let l=a.x-n.x,c=a.z-n.z,h=Math.hypot(l,c);if(h<1e-6)continue;let u=c*e.x-l*e.z>=0?1:-1,p=u*c/h,f=-u*l/h;if(this.isEdge(n.x+l/2,n.z+c/2,p,f,t)){e.set(p,0,f),r=l*f-c*p;break}}r===0&&this.normalAround(t),this.wallTo=this.edgeEnd(1,Math.max(r,0),i,s,t),this.wallFrom=-this.edgeEnd(-1,Math.max(-r,0),i,s,t)}normalAround(t){let e=this.wallNormal,n=e.x,i=e.z,s=qm*this.footLength,r=b=>{let _=Math.cos(b),S=Math.sin(b),v=this.wall.x+(n*_+i*S)*s,M=this.wall.z+(i*_-n*S)*s;return this.offGround(v,M,t)},o=8,a=2*Math.PI/o,l=[];for(let b=0;b<o;b++)l.push(r(b*a));let c=-1,h=-1;for(let b=0;b<o;b++)!l[(b+o-1)%o]&&l[b]&&(c=c<0?b:-2),l[b]&&!l[(b+1)%o]&&(h=h<0?b:-2);if(c<0||h<0)return;let u=(b,_,S)=>{for(let v=0;v<Zr;v++){let M=(b+_)/2;r(M)===S?b=M:_=M}return(b+_)/2},p=u((c-1)*a,c*a,!1),f=u(h*a,(h+1)*a,!0);f<p&&(f+=2*Math.PI);let g=(p+f)/2,x=Math.cos(g),y=Math.sin(g);e.set(n*x+i*y,0,i*x-n*y).normalize()}edgePoint(t,e){let n=this.wallNormal,i=Wm*this.footLength,s=this.wall.x-n.z*t-n.x*i,r=this.wall.z+n.x*t-n.z*i,o=this.heightAt(s,r,e);if(!(Math.abs(o-e)<this.edgeHeight))return null;let a=0,l=Number.NaN;for(let h of[2,4,6,8]){let u=h/8*2*i,p=this.heightAt(s+u*n.x,r+u*n.z,e),f=this.hit.normal.y>=this.steepCos;if(Math.abs(p-o)<this.edgeHeight&&f){a=u;continue}if(this.passable(p-e)&&f)return null;l=u;break}if(Number.isNaN(l))return null;for(let h=0;h<Dn;h++){let u=(a+l)/2,p=this.heightAt(s+u*n.x,r+u*n.z,e);Math.abs(p-o)<this.edgeHeight&&this.hit.normal.y>=this.steepCos?a=u:l=u}let c=(a+l)/2;return this.edge.set(s+c*n.x,0,r+c*n.z)}isEdge(t,e,n,i,s){let r=un*this.footLength;return this.passable(this.heightAt(t-n*r,e-i*r,s)-s)?this.offGround(t+n*r,e+i*r,s):!1}lookBeforeSetting(t,e,n,i){this.scanForGap(t,e,this.horizontal(n),0,i)}firmRun(t,e,n,i,s){let r=this.footLength/2,o=0;for(;o<s&&!this.offGround(t+n.x*(o+r),e+n.z*(o+r),i);)o+=r;return Math.min(o,s)}offGround(t,e,n){return!this.passable(this.heightAt(t,e,n)-n)||this.hit.normal.y<this.steepCos}edgeEnd(t,e,n,i,s){let r=this.wallNormal,o=un*this.footLength,a=h=>{let u=this.wall.x+r.z*t*h+r.x*o,p=this.wall.z-r.x*t*h+r.z*o;return this.offGround(u,p,s)},l=Math.min(e,i),c=Math.min(l+n,i);for(;l<i&&a(c);)l=c,c=Math.min(l+n,i);if(l>=i)return i;for(let h=0;h<Zr;h++){let u=(l+c)/2;a(u)?l=u:c=u}return c}beyondWall(t){let e=un*this.footLength,n=this.heightAt(this.wall.x+this.wallNormal.x*e,this.wall.z+this.wallNormal.z*e,t);return Number.isFinite(n)&&this.hit.normal.y<this.steepCos?Number.NEGATIVE_INFINITY:n}get steepCos(){return this.config.maxSlope<90?Math.cos(this.config.maxSlope*Math.PI/180):Number.NEGATIVE_INFINITY}tooSteep(t,e,n){let i=this.config.maxSlope;if(!(i<90)||!Number.isFinite(t))return!1;let s=i*Math.PI/180;return Math.abs(t)/e>Math.tan(s)&&n<Math.cos(s)}heightAt(t,e,n){let i=this.config,s=this.tmp.set(t,n+i.groundProbeHeight,e);return this.detector.castDown(s,i.groundProbeHeight+i.groundProbeDepth,this.hit)?this.hit.point.y:Number.NEGATIVE_INFINITY}stanceTread(t,e){let n=this.profile,i=this.edgeHeight,s=n.treadIndex(t);if(s>=0&&this.passable(Tt(n.treads[s],t)-e))return s;let r=-1,o=Number.POSITIVE_INFINITY;for(let a=0;a<n.count;a++){let l=n.treads[a],c=Math.min(Math.max(t,l.start),l.end),h=Math.abs(c-t);Math.abs(Tt(l,c)-e)<i&&h<o&&(r=a,o=h)}return r>=0&&(n.treads[r].gap=!1),r}passable(t){return t<=this.config.maxStepUp&&t>=-this.config.maxStepDown}dropFraction(t,e){let n=this.profile,i=n.along(t),s=n.along(e),r=n.treadIndex(s);if(s-i<1e-6||r<=0)return 0;let o=n.treads[r];if(!o.startEdge||o.start<=i)return 0;let a=o.start+this.heelBack+hn*this.footLength-i;return Math.min(Math.max(a/(s-i),0),1)}levelChange(t,e,n,i,s,r,o){if(!i.grounded)return!0;let a=i.hit,l=a.normal;if(l.y<1e-6||o&&l.y<this.steepCos)return!0;let c=(x,y,b)=>Math.abs(y-(a.point.y-(l.x*(x-a.point.x)+l.z*(b-a.point.z))/l.y));if(c(t.x,e,t.z)>=r)return!0;let h=i.toeHit.point;if(i.toeGrounded&&c(h.x,h.y,h.z)>=r)return!0;if(!o)return!1;let u=this.config,p=Math.min(e,a.point.y)-u.groundProbeDepth,f=Math.max(e,a.point.y)+u.groundProbeHeight,g=this.tmp.set(n.x,f,n.z).addScaledVector(this.horizontal(s),this.toeFront);return this.detector.castDown(g,f-p,this.hit)?c(this.hit.point.x,this.hit.point.y,this.hit.point.z)>=r:!0}horizontal(t){return this.dir.set(t.x,0,t.z).normalize()}};var ls=class{seed;constructor(t){this.seed=Math.floor(t)>>>0}sample(t,e){return(this.octave(t,e)*2+this.octave(t+1e3,e*2.3))/3}octave(t,e){let n=Math.floor(e),i=e-n,s=i*i*i*(i*(i*6-15)+10),r=this.hash(t,n),o=this.hash(t,n+1);return r+(o-r)*s}hash(t,e){let n=(this.seed^Math.imul(t+2654435769,2246822507)^Math.imul(e,3266489909))>>>0;return n=Math.imul(n^n>>>16,2146121005),n=Math.imul(n^n>>>15,2221713035),n^=n>>>16,(n>>>0)/4294967295*2-1}};function io(d){return{side:d,phase:"PLANTED",position:new m,rotation:new F,planted:new m,plantedRotation:new F,swing:{start:new m,end:new m,startRotation:new F,endRotation:new F,landing:new m,landingRotation:new F,startTangent:new m,t:0,height:0,heelStrike:0,detour:new m,retargetFrom:1,previousEnd:new m,previousEndRotation:new F,dropDelay:0},steps:0}}var no=.12,fg=.25,Nl=.38,Pl=.15;function hs(d,t,e,n,i,s=1,r=0){let o=d.end.y>d.start.y,a=t*(1-t)*(1-t),l=o?0:s,{s:c,k:h,turn:u}=xg(d,t,s,r),p=d.end,f=d.endRotation;if(d.retargetFrom<1&&t<1){let g=Ft((t-d.retargetFrom)/(1-d.retargetFrom));p=mg.lerpVectors(d.previousEnd,d.end,g),f=gg.slerpQuaternions(d.previousEndRotation,d.endRotation,g)}n.lerpVectors(d.start,p,c).addScaledVector(d.startTangent,a*l),n.addScaledVector(d.detour,Math.sin(Math.PI*t)**2),n.y=d.start.y+(p.y-d.start.y)*h+d.startTangent.y*a*l+e*us(t,s),i.slerpQuaternions(d.startRotation,f,u)}var mg=new m,gg=new F;function so(d,t,e){return d.retargetFrom>=1||t>=1?e.copy(d.end):e.lerpVectors(d.previousEnd,d.end,Ft((t-d.retargetFrom)/(1-d.retargetFrom)))}function xg(d,t,e,n){let i=d.end.y>d.start.y,s=Ft((t-no)/(1-2*no)),r=no*(1-n),o=Ft((t-r)/(1-2*r));return{s:i?s:cs(o,Ft(t),e),k:i?Ft(t/.6):cs(Ft((t-.4)/.6),d.dropDelay>0?Ft((t-d.dropDelay)/(1-d.dropDelay)):Ft(t),e),turn:cs(Ft(t/.5),Ft((t-Pl)/(1-Pl)),e)}}function us(d,t=1){let e=Nl+(fg-Nl)*t;return d>=e?1-Ft((d-e)/(1-e)):cs(Math.sin(Math.PI/2*(d/e)),Ft(d/e),t)}function cs(d,t,e){return d+(t-d)*e}function Ft(d){let t=Math.min(Math.max(d,0),1);return t*t*(3-2*t)}var tt=Math.PI/180,ds=.25,bg=.6,Ll=.75,_g=30,vg=1,Cl=.9995,Sg=.13,Mg=.03,wg=.2,jt=.007,Ag=.5,Tg=.7,Eg=7,Rg=3,Ig=.5,Ng=-.03,Fl=.6,Pg=.97,Lg=10,Cg=.8,at=["left","right"],Dl=12,Fg=.25,Dg=.1,Og=.45,Ug=.8,Bg=19,zg=12,ro=.3,Vg=15*tt,kg=.3,Hg=15*tt,Gg=1.75,Wg=.25,qg=.25,Xg=5,Yg=20*tt,Ol=70*tt,Jg=.995,Kg=40,jg=.4,$g=1.57,Zg=.56,Qg=33,t0=.3,Ul=.4,e0=.5,n0=.03,i0=.05,s0=1.35,r0=2,o0=Math.cos(5*Math.PI/180),a0=1,l0=.15,ps=.05,fs=1,c0=.5,h0=.35,u0=.3,d0=.5,Bl=.35,p0=.3,f0=.6,m0=.8,g0=.75,x0=.5,zl=Math.PI/6,Vl=3,y0=Math.PI/12,b0=.5,_0=.3,v0=.5,ms=.2,kl=.08,Hl=[.65,.65],Gl=[-.8,.5],oo=[.35,.55],Wl=[-.5,.5],S0=.2,ao=1.8,M0=[19,7,-3],ql=[10,5,-5],Xl=[75,70,65],Yl=[25,40,15],w0=.6,lo=.25,A0=3,T0=25,Jl=.3,E0=.6,Kl=[-25,-37,-23],R0=.3,I0=.001,Oe=.08,jl=.04,$l=.04,N0=4,Zl=10,Ql=10,P0=.25,L0=.35,tc=.15,ec=[.02,.03],C0=.35,nc=.3,F0=.4,ic=[.25,.3],D0=.3,O0=.4,sc=32,U0=.9,B0=.4,co=[.2,.75],z0=.8,V0=.05,k0=.3,H0=.3,G0=2.2,W0=45,rc=.3,q0=.2,X0=.25,oc=.5,Y0=.3,J0=1,K0=.5,j0=1.4,ac=8,$0=10,ho=.15,Z0=1.5,Q0=14,tx=.5,ex=.8,nx=.5,ix=4,sx=.35,lc=.5,cc=.7,rx=.2,hc=.7,ox=25*Math.PI/180,ax=.03,lx=3.2,cx=.3,hx=.2,uc=20*tt,gs=8*tt,ux=360*tt,dx=.22,dc=.2,px=45*tt,fx=45*tt,mx=.4,gx=.2,pc=30*tt,xx=10*tt,fc=.5,mc=.5,gc=.25,xc=1,yx=.1,yc=2,uo=.5,bx=.3,_x=.6,vx=Math.cos(Math.PI/12),Sx=Math.sin(15*Math.PI/180),Mx=.25,wx=.1,Ax=.5,Tx=.06,Ex=.6,Rx=4,Ix=2.2,Nx=.72,Px=1.8,Lx=.6,Cx=.15,bc=.8,_c=.18,Fx=.4,Dx=-.08,vc=25*Math.PI/180,Ox=.1,Ux=8,Sc=10*tt,Bx=.2,zx=.12,Vx=Math.cos(70*Math.PI/180),kx=.3,Hx=2,Gx=2,Wx=1/3,qx=1.3,Xx=15*Math.PI/180,Yx=.4,Mc=Math.cos(20*Math.PI/180),Jx=8*tt,Kx=.45,po=.01,jx=.14,$x=.13,It=new m(0,1,0),Zx=1e-9,fo=8,Qx=.36,ty=.36,ey=.3,ny=.07,iy=.09,xs=.05,Un=class d{config;planner;gait;pelvis;torso;arms;touch;surfaces=null;twist;jumping;body;feet;stairs;travelLimit=Number.POSITIVE_INFINITY;standTarget=new m(Number.NaN,0,0);stopPoint=new m(Number.NaN,0,0);colliders=null;targetCrouch=0;crouch=0;crouchFeet=0;crouchStopping=!0;crouchHeelAngle={left:0,right:0};crouchLift=0;narrowPath;balance=0;balanceTilt=0;ledgePath;ledgeBlend=0;rig;detector;placementConfig={...Zi};hipShift=new m;air={left:wc(),right:wc()};airTime=0;leap={pending:!1,oneFoot:!1,up:0,speed:0,heading:0,ground:Number.NaN,lead:"left",split:1,time:0,stride:!1,reach:1,airStep:!1};leapRefused=!1;leapUnchecked=null;heldTime=0;lookedOffHeading=Number.NaN;leapCount=0;leapVary={lead:[0,0],trail:[0,0],trailLanding:0,drive:[0,0],side:{left:0,right:0},landing:{left:0,right:0},lean:0,arm:{left:[0,0,0],right:[0,0,0]},elbow:{left:0,right:0},split:1,tuck:1,tuckSide:{left:0,right:0},lateSide:"left",lateTime:0};lateOffset=new m;reachSide={left:0,right:0};leapArmSide={left:0,right:0};leapElbowSide={left:0,right:0};leapArmsOn=!1;driveFrom=Number.NaN;strideJump=null;pushed=0;poseSpeed=0;sticking=!1;jumpLimbs=0;leapLimbs=0;leapArmStart={left:0,right:0};gapAhead={edge:0,width:0,far:0};leapDirection=new m;settleBlend=1;settleFrom={left:{position:new m,rotation:new F},right:{position:new m,rotation:new F}};settleCheck={valid:!1,settled:!1,age:0,root:new j};settleOffset=new m;swingIntent={left:{speed:0,replanned:!0},right:{speed:0,replanned:!0}};landingEnds={left:new m,right:new m};landed={left:!1,right:!1};pivotApplied={left:0,right:0};shiftMatrix=new j;toeOffLevel={left:0,right:0};toeBend={left:0,right:0};swingGround={left:Number.NEGATIVE_INFINITY,right:Number.NEGATIVE_INFINITY};swingClimb={left:Number.NEGATIVE_INFINITY,right:Number.NEGATIVE_INFINITY};ankleAxis=new m;ankleShin=new m;ankleFoot=new m;ankleToe=new m;ankleQ=new F;ankleRotation=new F;liftoffToeBend={left:0,right:0};airStartOffset=0;footPrevious={left:new m,right:new m};lastFootDt=0;stairLimit=Number.POSITIVE_INFINITY;stepSlope=0;plannedSlope=0;slopeFrom=new m(Number.NaN,0,0);groundSlope=0;slopeLimit=Number.POSITIVE_INFINITY;stairLean=0;stairSlope=0;glance=0;levelAhead=0;glanceProbe=0;narrowProbe=0;stillSteps=0;narrowAlong=new m;ledgeProbe=0;ledgeOn=!1;ledgeLeaving=0;ledgeExitLimit=Number.POSITIVE_INFINITY;ledgeIdleAcross=!1;ledgeFacing=new m;ledgeFaced=!1;backBand;backDepth;wallSamples=new Array(6).fill(Number.NEGATIVE_INFINITY);wallSample=0;handWall={left:Number.NEGATIVE_INFINITY,right:Number.NEGATIVE_INFINITY};handWallSide="left";handAt=new m;handRight=new m;handFingers=new m;ledgeLean=0;ledgeHipBack=0;ledgeRays={count:0};ledgeExit=new m;ledgeTravel=new m;ledgeExitAlong=new m;ledgeExitProbe=new m;ledgeAlong=new m;wanted=new m;stairDescent=0;climb=0;lastRootHeight=Number.NaN;pushOff={left:0,right:0};reachAnkles={left:new m,right:new m};pushPosition=new m;pushHip=new m;stairCenter=new m;turnDirection=new m;landingDirection=new m;backOff=new m;away=new m;stairTangent=new m;pushRotation=new F;landingPrep=0;legs;qRoot=new F;tmp=new m;footAxis=new m;pole=new m;displacement=new m;sampleHit=pt();samplePos=new m;samplePos2=new m;sampleRot=new F;sampleAxis=new m;tipDirection=new m;solePoints=[new m,new m,new m];landingVelocity=new m;midStanceDisplacement=new m;midStanceVelocity=new m;qPivot=new F;restFootYaw={left:0,right:0};contacts={left:new m,right:new m};noise;noiseTime=0;variationNow={lean:0,headYaw:0,headPitch:0,armLeft:1,armRight:1,crouchArmLead:0,crouchElbowLeft:0,crouchElbowRight:0};armForwardSide={left:0,right:0};elbowBendSide={left:0,right:0};constructor(t,e,n,i={...wn},s=1){this.noise=new ls(s),this.rig=t,this.detector=n,this.config=i,this.syncPlacementConfig(),t.root.updateWorldMatrix(!0,!0);let r=t.root.getWorldQuaternion(new F).invert();this.body=new Li(t.root,e,n,i);let o={left:new ln(n,t.root,t.left,this.placementConfig),right:new ln(n,t.root,t.right,this.placementConfig)};this.planner=new ts(t,o,i,e),this.gait=new es(i),this.pelvis=new qi(t,i),this.torso=new Yi(t,i),this.arms=new Gi(t,i),this.touch=new Hi(t,i),this.twist=new Ki(t),this.jumping=new ns(i);let a=p=>{let f=t[p],g=f.thigh.getWorldPosition(new m),x=f.shin.getWorldPosition(new m).addScaledVector(e,i.kneePoleDistance),y=new Qi(f,t.root),_=f.foot.getWorldPosition(new m).clone().sub(f.shin.getWorldPosition(new m)),S=y.toeLocal.clone().applyQuaternion(f.foot.getWorldQuaternion(new F));return{ik:new Ln(f,e),roll:y,restAnkle:_.angleTo(S),ankleHeight:-S.y,poleOffsetLocal:x.sub(g).applyQuaternion(r),result:null}};this.legs={left:a("left"),right:a("right")},this.feet={left:io("left"),right:io("right")};let l=p=>{let f=this.legs[p].roll;return Math.hypot(f.toeLocal.x-f.heelLocal.x,f.toeLocal.y-f.heelLocal.y,f.toeLocal.z-f.heelLocal.z)},c=ll(t,e),h=c.left&&c.right?{front:Math.max(c.left.front,c.right.front),back:Math.max(c.left.back,c.right.back)}:c.left??c.right;this.stairs=new as(n,i,(l("left")+l("right"))/2,h),this.narrowPath=new $i(n),this.ledgePath=new ji(n),this.backBand=qr(t);let u=this.backBand.hips[1]/1.1;this.backDepth=ol(t,e)??{hips:jx*u,chest:$x*u},this.body.groundLine=(p,f)=>this.standingGround(p,this.stairs.groundHeight(p,f)),this.body.gapLine=(p,f,g,x,y)=>this.stairs.gapLine(p,f,g,x,y)}standingGround(t,e){if(!Number.isFinite(e))return e;let n=this.gait.mode==="idle",i=Number.POSITIVE_INFINITY,s=!1;for(let a of at){let l=this.feet[a],c=l.planted.y;if(l.phase!=="PLANTED"){if(n){s=!0;continue}c=Math.min(c,l.swing.landing.y)}i=Math.min(i,c-this.planner.placement(a).ankleHeight)}if(s&&!(i-e>this.config.maxStepDown))return e;let r=i-e,o=this.config.maxStepDown;return!n&&r>o&&(r>r0*o||!this.betweenFeet(t))?e:e+Math.max(i-e-(n?n0:i0)*this.config.stepLength,0)}betweenFeet(t){if(this.body.state.airborne||this.jumping.phase!=="GROUNDED")return!1;let e=b0*this.stairs.gapReach;for(let l of at){let c=this.feet[l];if(c.phase!=="SWING"&&Math.hypot(t.x-c.planted.x,t.z-c.planted.z)<=e)return!0}for(let l of at)if(this.feet[l].phase!=="PLANTED"&&!this.planner.landingGrounded[l])return!1;let n=s0*this.stairs.gapReach,i=(l,c)=>{let h=c.x-l.x,u=c.z-l.z,p=h*h+u*u;if(p<1e-6||p>n*n)return!1;let f=((t.x-l.x)*h+(t.z-l.z)*u)/p;return f>0&&f<1},s=this.feet.left,r=this.feet.right,o=s.phase==="PLANTED"?s.planted:s.swing.landing,a=r.phase==="PLANTED"?r.planted:r.swing.landing;return i(o,a)||s.phase!=="PLANTED"&&i(s.planted,a)?!0:r.phase!=="PLANTED"&&i(o,r.planted)}get targetSpeed(){return this.body.targetSpeed}set targetSpeed(t){this.body.targetSpeed=t}get targetHeading(){return this.body.targetHeading}set targetHeading(t){this.body.targetHeading=t}get speed(){return this.body.state.speed}get velocity(){return this.body.state.velocity}shift(t){this.body.shift(t),this.torso.shift(t),this.touch.shift(t),this.stairs.shift(t),this.narrowPath.shift(t),this.ledgePath.shift(t),this.lastRootHeight+=t.y,Number.isNaN(this.leap.ground)||(this.leap.ground+=t.y);for(let e of at){let n=this.feet[e];n.position.add(t),n.planted.add(t),n.swing.start.add(t),n.swing.end.add(t),n.swing.landing.add(t),n.swing.previousEnd.add(t),this.air[e].start.add(t),this.air[e].previous.add(t),this.settleFrom[e].position.add(t),this.footPrevious[e].add(t)}this.settleCheck.root.premultiply(this.shiftMatrix.makeTranslation(t.x,t.y,t.z))}reset(){this.syncPlacementConfig(),this.crouch=Math.min(Math.max(this.targetCrouch,0),1),this.crouchFeet=Y(this.crouch),this.planner.toeOut=(fo+this.crouchFeet*this.config.crouchToeOut)*tt,this.crouchStopping=!0,this.planner.stagger=this.crouchFeet*this.config.crouchStagger;let t=this.config.crouchStagger===0?0:this.crouchFeet*this.config.crouchHeelLift*tt;this.crouchHeelAngle.left=this.config.crouchStagger<0?t:0,this.crouchHeelAngle.right=this.config.crouchStagger>0?t:0,this.crouchLift=0;let e=this.crouchFeet*this.config.crouchStepWidth;this.planner.widthOverride=e>0?this.planner.naturalStepWidth()+e:null,this.planner.syncStepWidth(),this.jumping.reset(),this.strideJump=null,this.leap.pending=!1,this.leap.ground=Number.NaN,this.landingPrep=0,this.settleBlend=1,this.settleCheck.valid=!1,this.lastFootDt=0,this.stairs.reset(),this.narrowPath.reset(),this.standTarget.x=Number.NaN,this.narrowProbe=0,this.stillSteps=0,this.balance=0,this.balanceTilt=0,this.ledgePath.reset(),this.ledgeBlend=0,this.ledgeProbe=0,this.ledgeFaced=!1,this.ledgeOn=!1,this.ledgeLeaving=0,this.ledgeExitLimit=Number.POSITIVE_INFINITY,this.ledgeLean=0,this.ledgeHipBack=0,this.wallSamples.fill(Number.NEGATIVE_INFINITY),this.handWall.left=this.handWall.right=Number.NEGATIVE_INFINITY,this.planner.landingShift.set(0,0,0),this.stairLimit=Number.POSITIVE_INFINITY,this.groundSlope=this.stepSlope=this.plannedSlope=0,this.slopeFrom.x=Number.NaN,this.slopeLimit=Number.POSITIVE_INFINITY,this.stairLean=0,this.stairSlope=0,this.glance=0,this.levelAhead=0,this.glanceProbe=0,this.stairDescent=0,this.climb=0,this.lastRootHeight=Number.NaN,this.gait.minFrequency=0,this.pivotApplied.left=0,this.pivotApplied.right=0,this.body.reset(),this.pelvis.reset(),this.pelvis.forgetMotion(),this.torso.reset(),this.arms.reset(),this.touch.reset(),this.twist.reset(),this.gait.reset();for(let n of at)this.toeBend[n]=0,this.liftoffToeBend[n]=0,this.legs[n].roll.bendToe(0);this.rig.root.updateWorldMatrix(!0,!0);for(let n of at){let i=this.feet[n];this.displacement.set(0,0,0),this.planner.planLanding(n,this.displacement,this.velocity,0,i.planted,i.plantedRotation),i.position.copy(i.planted),i.rotation.copy(i.plantedRotation),i.phase="PLANTED",i.swing.t=0,i.steps=0,this.restFootYaw[n]=ft(this.footYaw(n,i.plantedRotation)-this.bodyYaw()-this.planner.toeOutYaw(n))}}footYaw(t,e){let n=this.legs[t].roll,i=this.tmp.subVectors(n.toeLocal,n.heelLocal).applyQuaternion(e);return Math.atan2(i.x,i.z)}bodyYaw(){let t=this.body.state.forward;return Math.atan2(t.x,t.z)}pivotStanceFoot(t,e,n,i){if(i!==void 0){let a=ft(this.bodyYaw()+this.restFootYaw[t]+this.planner.toeOutYaw(t)-this.footYaw(t,n)),l=this.body.state.turnRate,c=mt((this.gait.turnPerStepScale-1)/2,0,1),h=Math.abs(a)-(uc+(fx-uc)*c),u=Math.abs(l)>xx&&Math.sign(a)!==Math.sign(l)||h<=-gs?0:Math.sign(a)*(h>=gs?h:(h+gs)**2/(4*gs)),p=ux*i;this.pivotApplied[t]+=mt(u-this.pivotApplied[t],-p,p)}let s=this.pivotApplied[t];if(s===0)return;let r=this.qPivot.setFromAxisAngle(It,s),o=this.tmp.copy(this.legs[t].roll.toeLocal).applyQuaternion(n).add(e);e.sub(o).applyQuaternion(r).add(o),n.premultiply(r)}requestJump(t){return this.body.state.airborne?!1:this.body.state.speed>=cn(this.config)?this.strideJump||this.leap.pending||this.jumping.phase!=="GROUNDED"&&this.jumping.phase!=="LANDING"?!1:(this.strideJump={intent:t,wait:0},!0):this.jumping.request(Number.NaN,this.predictJump(t))?(this.jumping.crouchScale=1,this.rollLeap(),!0):!1}predictJump(t,e=!1){let n=this.body.state,i=this.config,s=Number.isFinite(n.groundHeight)?n.groundHeight:n.position.y,r=_e(i,{speed:n.speed,intent:t,stride:e});for(let o=0;o<2;o++){let a=r.vx*(r.flight+r.takeoffTime)+(r.vx>n.speed+.001?.5*(r.vx-n.speed)*r.pushTime:0),l=this.tmp.copy(n.position).addScaledVector(n.travel,a);if(l.y=n.position.y+i.groundProbeHeight,!this.detector.castDown(l,i.groundProbeHeight+Rg,this.sampleHit))break;let c=this.sampleHit.point.y-s;r=_e(i,{speed:n.speed,intent:t,rise:c,stride:e})}return r}jumpReachSide(){for(let t of at)this.reachSide[t]=this.leapVary.arm[t][1]*this.jumpLimbs;return this.reachSide}jumpPoseSpeed(){let t=this.jumping,e=t.profile,n=this.body.state.speed;return t.standingTakeoff&&e.vx>e.approach&&(t.phase!=="GROUNDED"||this.sticking)?Math.min(n,e.approach):n}pushForward(t){let e=this.jumping,n=e.profile,i=this.body.state;if(e.phase!=="TAKEOFF"&&!t||!e.standingTakeoff||!(n.vx>n.approach)){this.pushed=0;return}let s=t?1:Math.min(Math.max((e.time-n.descentTime)/n.pushTime,0),1),r=.5*(n.vx-n.approach)*n.pushTime*s*s+(t?n.vx*e.liftoffElapsed:0);r>this.pushed&&this.body.shift(this.tmp.copy(i.forward).multiplyScalar(r-this.pushed)),this.pushed=t?0:r}updateVariation(t){let e=this.config.variation;this.noiseTime+=t;let n=this.noiseTime,i=(r,o)=>e>0?e*this.noise.sample(r,n*o):0;this.gait.frequencyScale=1+.03*i(0,.4);let s=this.variationNow;s.lean=1.5*tt*i(1,.25),s.headYaw=4*tt*i(2,.3),s.headPitch=2*tt*i(3,.35),s.armLeft=1+.12*i(4,.35),s.armRight=1+.12*i(5,.35),s.crouchArmLead=i(6,ho),s.crouchElbowLeft=i(7,ho),s.crouchElbowRight=i(8,ho)}restPose(){this.pelvis.reset(),this.pelvis.forgetMotion(),this.torso.reset(),this.arms.reset(),this.touch.reset(),this.twist.reset();for(let t of at)this.legs[t].ik.resetToRest(),this.legs[t].result=null,this.toeBend[t]=0,this.liftoffToeBend[t]=0,this.legs[t].roll.bendToe(0)}update(t){let{feet:e,rig:n}=this;this.updateVariation(t),this.stairs.level=this.onNarrowPath(),this.stairs.setMotion(this.gait.blend,this.body.state.speed),this.stairs.update(t),this.updateStairDescent(t),this.syncPlacementConfig(),this.updateNarrow(t);let i=this.updateLedge(t);this.planner.syncStepWidth();let s=Math.min(Math.max(this.targetCrouch,0),1),r=this.config.crouchRate*t;this.crouch+=Math.max(-r,Math.min(r,s-this.crouch));let o=Y(this.crouch);this.updateCrouchLift(t);let a=Y(this.balance),l=Y(this.ledgeBlend);this.crouchFeet=o,this.planner.toeOut=(fo*(1-.6*this.gait.blend)+this.crouchFeet*this.config.crouchToeOut)*tt*(1-a)*(1-l),this.crouchStopping=this.body.targetSpeed<=jt*this.config.walkSpeed,this.planner.stagger=this.crouchStopping?this.crouchFeet*this.config.crouchStagger*(1-a)*(1-l):0,this.body.speedLimit=Math.min(this.config.runSpeed+(this.config.crouchMaxSpeed-this.config.runSpeed)*o,this.config.runSpeed+(this.config.narrowMaxSpeed-this.config.runSpeed)*a,this.ledgeExitLimit,this.ledgeOn?this.config.ledgeMaxSpeed:this.config.runSpeed+(this.config.ledgeMaxSpeed-this.config.runSpeed)*l,i?0:Number.POSITIVE_INFINITY,this.stairSpeedLimit(t),this.slopeSpeedLimit(t)),this.centerOnPath(t,a),this.keepBackToWall(t,l),l<=0&&this.backOffWall(t),this.slideOffColliders(),this.pelvis.reset(!1),this.body.update(t),this.body.ledge.lengthSq()>0&&this.stairs.noteLedge(this.body.state.position,this.body.ledge,this.body.state.groundHeight),ot(n.root,this.qRoot);let c=this.body.state.speed<=ps*this.config.walkSpeed&&this.targetSpeed>0&&this.body.speedLimit<ps*this.config.walkSpeed;this.heldTime=c?this.heldTime+t:0,this.updateGapJump(),this.updateStrideJump(t);let h=this.jumping.update(t,this.body.state,this.targetSpeed>0&&this.body.speedLimit>0);if(this.pushForward(h==="liftoff"),this.poseSpeed=this.jumpPoseSpeed(),h==="liftoff"){if(this.leap.pending)this.body.leap(this.leap.up,this.leap.speed,this.leap.heading,this.jumping.liftoffElapsed);else{let H=this.jumping.profile,k=this.body.state;H.vx>H.approach?this.body.leap(H.vy,H.vx,k.heading,this.jumping.liftoffElapsed):this.body.jump(H.vy,this.jumping.liftoffElapsed)}this.leap.pending||(this.leap.ground=Number.NaN),this.leap.pending=!1}else h==="landed"&&(!Number.isNaN(this.leap.ground)&&this.leap.oneFoot?this.landLeap(t):this.land(),this.leap.ground=Number.NaN,this.stairs.leaping=!1,this.stairs.crossHeld=!1);let u=this.body.state.airborne&&h!=="liftoff";if(u)this.updateAirFeet(t),this.lastFootDt=0;else{this.updateGaitMode(t);let H=Math.abs(this.body.state.turnRate);for(let k of this.gait.update(t,this.poseSpeed,H)){let V=e[k.side];if(k.type==="touchdown"){this.ledgeLeaving=Math.max(this.ledgeLeaving-1,0),V.planted.copy(V.swing.landing),V.plantedRotation.copy(V.swing.landingRotation),this.stairs.leaping?this.leapFrom(k.side):this.strideJump&&this.strideFrom(k.side),this.leapUnchecked=this.stairs.leaping?null:k.side,this.pivotApplied[k.side]=0,this.landed[k.side]=!0,V.steps++;let Q=this.speed<jt*this.config.walkSpeed&&!this.body.isTurning();this.stillSteps=Q?this.stillSteps+1:0,this.body.predict(this.gait.stanceDuration(this.speed,H),this.midStanceDisplacement,this.midStanceVelocity);let W=Math.max(this.speed,this.midStanceVelocity.length()),B=this.gait.dutyAt(W),J=B+(Math.min(Zg,B)-B)*this.stairDescent;this.gait.duty[k.side]=J+(Math.max(Nx,J)-J)*Y(this.ledgeBlend)}else this.beginSwing(V,t)}this.settleBlend<1&&(this.settleBlend=Math.min(this.settleBlend+t/q0,1));for(let k of at){let V=e[k],Q=this.legs[k].roll;if(this.footPrevious[k].copy(V.position),V.phase=this.gait.footState(k),V.phase==="SWING"){if(this.toeOffLevel[k]=0,V.swing.t=this.gait.swingProgress(k),this.retargetSwing(V),this.followTurn(V,t),hs(V.swing,V.swing.t,V.swing.height,V.position,V.rotation,1-this.gait.blend,this.gait.pace),this.keepUnderHip(k,V.position),this.keepStride(V.position),this.ledgeFaced&&this.ledgeBlend>0){let lt=this.stairs.heelBack+po,gt=this.ledgePath.fromWall(V.position);gt<lt&&V.position.addScaledVector(this.ledgePath.out,(lt-gt)*Y(this.ledgeBlend))}this.toeBend[k]=this.liftoffToeBend[k]*(1-Y(V.swing.t/rc));continue}if(this.keepUnderHip(k,V.planted),V.position.copy(V.planted),V.rotation.copy(V.plantedRotation),this.pivotStanceFoot(k,V.position,V.rotation,t),this.settleBlend<1){let lt=Y(this.settleBlend);V.position.lerpVectors(this.settleFrom[k].position,V.position,lt),V.rotation.slerpQuaternions(this.settleFrom[k].rotation,this.qPivot.copy(V.rotation),lt)}let W=Y(this.gait.stateProgress(k));V.phase!=="LIFT"&&(this.pushOff[k]=0);let B=this.crouchHeel(k,t);this.toeBend[k]=V.phase==="LIFT"?Math.max(this.heelLift*this.liftCurve(this.gait.stateProgress(k)),this.pushOff[k],B):B,this.toeBend[k]>0&&Q.roll(V.position,V.rotation,"toe",this.toeBend[k]),V.phase==="PLANT"&&this.landed[k]&&ys(Q,V.position,V.rotation,V.swing.heelStrike*(1-W)),V.phase==="PLANTED"&&ys(Q,V.position,V.rotation,this.jumping.landingRoll());let J=this.leapVary.lateTime;V.phase==="PLANTED"&&k===this.leapVary.lateSide&&J>0&&this.jumping.phase==="LANDING"&&this.jumping.time<J&&V.position.addScaledVector(this.lateOffset,1-Y(this.jumping.time/J));let et=Math.min(this.jumping.toeOff(),this.toeOffLevel[k]+t/Dg);this.toeOffLevel[k]=et,et>0&&V.phase!=="LIFT"&&(this.toeBend[k]=this.jumping.profile.toeOff*Math.PI/180*et,Q.roll(V.position,V.rotation,"toe",this.toeBend[k])),this.liftoffToeBend[k]=this.toeBend[k]}this.lastFootDt=t}!this.leap.pending&&h!=="liftoff"&&(this.driveFrom=Number.NaN),this.leap.oneFoot&&!u&&(this.leap.pending||h==="liftoff")&&this.leapDrive(h==="liftoff"?1:this.jumping.takeoffProgress);for(let H of at){let k=e[H];this.contacts[H].copy(this.legs[H].roll.heelLocal).applyQuaternion(k.plantedRotation).add(k.planted)}this.body.updateWeightShift(t,this.contacts,{left:u?0:this.gait.supportWeight("left"),right:u?0:this.gait.supportWeight("right")});let p=this.body.state,f=this.config;this.hipShift.copy(p.shift).addScaledVector(p.forward,-o*f.crouchHipBack-this.ledgeHipBack);let g=Cl+(Pg-Cl)*this.gait.blend;for(let H of at){let k=this.reachAnkles[H].copy(e[H].position);this.canPushOff(H)&&this.pushOffPose(e[H],Ol,k,this.pushRotation)}this.pelvis.update({left:e.left.position,right:e.right.position},this.hipShift,{forward:p.forward,supportWeights:p.supportWeights,speed:this.poseSpeed,targetHeight:(u?this.airHeight():this.runHeight())-o*Math.max(f.crouchDepth-this.crouchLift,0)+this.jumping.hipOffset(),standHeight:this.planner.standHeight(),extraPitch:o*f.crouchPelvisTilt*Math.PI/180,reachWeights:u?{left:this.landingPrep,right:this.landingPrep}:{left:this.reachWeight("left"),right:this.reachWeight("right")},kneeBend:{left:this.stanceKnee("left"),right:this.stanceKnee("right")},kneeWeights:u?{left:0,right:0}:{left:this.gait.supportWeight("left")*(1-this.gait.blend),right:this.gait.supportWeight("right")*(1-this.gait.blend)},maxReach:g,reachAnkles:this.reachAnkles,limitRounding:this.gait.blend,dt:t,obliquity:u?0:this.pelvisObliquity(),rotation:this.gait.mode==="idle"?void 0:this.pelvisRotation()*(1-l),tilt:u?0:this.pelvisTiltWave()*(1-l),landings:u?void 0:{left:so(e.left.swing,e.left.swing.t,this.landingEnds.left),right:so(e.right.swing,e.right.swing.t,this.landingEnds.right)},landingWeights:{left:this.landingAnticipation("left"),right:this.landingAnticipation("right")}}),h==="liftoff"&&this.beginAir(t);for(let H of at)this.air[H].previous.copy(e[H].position);this.pushOffStairs(g);for(let H of at){let k=this.legs[H],V=e[H];K(k.ik.leg.thigh,this.pole),this.tmp.copy(k.poleOffsetLocal).applyQuaternion(this.qRoot),this.tmp.applyAxisAngle(It,(H==="left"?1:-1)*(fo+o*f.crouchKneeOut)*tt),this.pole.add(this.tmp),k.result=k.ik.solve(V.position,this.pole,V.rotation),V.phase==="SWING"&&this.gait.blend>0&&!u&&this.swingAnkle(H),u&&(this.toeBend[H]*=Math.exp(-t/(rc*this.jumping.profile.tuckTime))),k.roll.bendToe(this.toeBend[H])}let x=Math.min(Math.max(this.stairs.slope(p.position,p.travel),-1),1),y=(x>0?Bg*x:-zg*x)*tt;this.stairLean+=(y-this.stairLean)*(1-Math.exp(-t/ro)),this.stairSlope+=(x-this.stairSlope)*(1-Math.exp(-t/ro));let b=!p.airborne&&p.speed>.2&&this.gait.blend<.5;if(this.glanceProbe-=t,!b)this.levelAhead=0;else if(this.glanceProbe<=0){this.glanceProbe=Wg;let H=this.tmp.copy(p.position).addScaledVector(p.travel,Gg*f.stepLength);H.y=p.groundHeight+f.groundProbeHeight,this.levelAhead=this.detector.castDown(H,f.groundProbeHeight+f.groundProbeDepth,this.sampleHit)?this.sampleHit.point.y-p.groundHeight:0}let _=b&&Math.abs(this.levelAhead)>qg*f.maxStepUp&&Math.abs(this.stairSlope)<.25?Vg:0;this.glance+=(_-this.glance)*(1-Math.exp(-t/kg));let S=-Math.sign(p.facingOffset)*l*f.ledgeGaze*tt;this.torso.update({forward:p.forward,pelvis:this.pelvis.angles,acceleration:p.acceleration*(1-l)*this.facingCos,turnRemaining:this.body.turnRemaining(),speed:this.poseSpeed,angularVelocity:p.angularVelocity,dt:t,extraLean:((f.walkLean+(this.gait.run(f.jogLean,f.runLean)-f.walkLean)*this.gait.blend)*Math.PI/180+this.jumping.lean()+this.variationNow.lean+this.stairLean+this.leapLean())*(1-l)+this.ledgeLean,curl:o*f.crouchLean*tt*(1-l),airborne:p.airborne,headOffset:{yaw:this.variationNow.headYaw+S,pitch:this.variationNow.headPitch+this.glance+this.jumping.gaze()+Hg*Math.max(-this.stairSlope,0)+a*f.narrowGaze*tt+l*Jx+o*f.crouchGaze*tt},headNod:1/(1+Xg*Math.abs(this.stairSlope)),running:this.gait.blend});let v=f,M=(H,k)=>this.gait.mix(H,k),T=1-Y(this.poseSpeed/(oc*v.walkSpeed)),A=(H,k)=>H+(k-H)*T,I=H=>Math.min(Math.sqrt(this.poseSpeed/H),j0),w=I(v.walkSpeed),P=v.armSwing*(w+(v.crouchArmSwing*I(v.crouchMaxSpeed)-w)*o),D=p.position.y;p.airborne?this.climb=0:t>0&&Number.isFinite(this.lastRootHeight)&&(this.climb+=((D-this.lastRootHeight)/t-this.climb)*(1-Math.exp(-t/hx))),this.lastRootHeight=D,this.touch.update(this.touchMotion(t),this.surfaces),this.braceOnWall(l);let L=Math.max(this.touch.weight("left"),this.touch.weight("right"))*v.narrowTouchRelax,C=a*(1-L),N=(H,k,V)=>{let Q=H+(k-H)*C;return Q+(V-Q)*l},R=this.jumping.phase!=="GROUNDED"&&this.jumping.standingTakeoff;this.jumpLimbs=R?1-(1-this.jumpLimbs)*Math.exp(-t/(lo/2)):this.jumpLimbs*Math.exp(-t/lo);let U=N(A(M(v.elbowBend,v.runElbowBend),v.idleElbowBend),v.narrowElbowBend,v.ledgeElbowBend)+o*v.crouchElbowBend+T0*this.jumpLimbs;this.leapArms(t,U);let E=o*(1-C)*(1-l),O=this.variationNow,z=Math.abs(v.crouchStagger)/2,q=this.tmp.subVectors(e.left.planted,e.right.planted).dot(p.forward)/2,it=this.gait.mode==="idle"&&z>1e-6?mt(q/z,-1,1):0;for(let H of at){let k=(H==="left"?O.crouchArmLead:-O.crouchArmLead)+(H==="left"?-1:1)*it*Q0/ac,V=H==="left"?O.crouchElbowLeft:O.crouchElbowRight;this.armForwardSide[H]=this.leapArmSide[H]+E*ac*k,this.elbowBendSide[H]=this.leapElbowSide[H]+E*$0*V}this.balanceTilt=C*v.narrowArmTilt*this.noise.sample(20,this.noiseTime*_x),this.arms.update({forward:p.forward,feetAhead:this.tmp.subVectors(e.right.position,e.left.position).dot(p.forward),stepLength:M(v.walkSpeed/v.stepFrequency,this.gait.run(v.jogStepLength,Math.min(v.runSpeed/v.runStepFrequency,v.runStepLength))),dt:t,acceleration:p.acceleration,swingScale:{left:this.variationNow.armLeft,right:this.variationNow.armRight},touch:{left:this.touch.weight("left"),right:this.touch.weight("right")},shoulderTilt:this.torso.shoulderLineTilt,lead:this.gait.blend,pose:{armAbduction:N(A(M(v.armAbduction,v.runArmAbduction),v.idleArmAbduction),v.narrowArmAbduction,v.ledgeArmAbduction)+this.jumping.armSpread()+E*v.crouchArmSpread,elbowBend:U,armSwing:N(M(P,this.gait.run(v.jogArmSwing,v.runArmSwing)),v.narrowArmSwing,0)*(this.facingCos>0?.5+.5*this.facingCos:.5+.3*this.facingCos),elbowSwingBend:N(M(v.elbowSwingBend,v.runElbowSwingBend),0,0),armForward:N(A(v.armForward,v.idleArmForward)-M(Y0*P,this.gait.run(J0*v.jogArmSwing,K0*v.runArmSwing)),v.narrowArmForward,v.ledgeArmForward)+o*v.crouchArmForward,armForwardSide:this.armForwardSide,armReach:this.jumping.armReach(),armReachSide:this.jumpReachSide(),limbStiffness:1+(A0-1)*Math.max(this.leapLimbs,this.jumpLimbs),elbowBendSide:this.elbowBendSide,abductionTilt:this.balanceTilt,fingerCurl:N(M(v.fingerCurl,v.fingerCurl*lx),bx,Kx)*(1-(1-tx)*E),armInward:N(M(0,v.runArmInward),0,0)}}),this.touch.apply(),this.twist.update(),K(n.hips,this.body.state.com)}get bodyRadius(){return H0*this.config.stepLength}get bodyHeight(){return G0*this.config.stepLength}slideOffColliders(){let t=this.colliders,e=this.body.state;if(!t||e.airborne)return;t.update();let n=Number.isFinite(e.groundHeight)?e.groundHeight:e.position.y,i=this.bodyRadius,s=this.away,r=t.distance(e.position.x,e.position.z,n+this.config.maxStepUp,n+this.bodyHeight,s);if(r>=i)return;this.body.drift.addScaledVector(s,i-r);let o=-(e.travel.x*s.x+e.travel.z*s.z);o>0&&(this.body.speedLimit=Math.min(this.body.speedLimit,this.config.walkSpeed*(1-o)))}backOffWall(t){let e=this.body.state,n=this.config.walkSpeed/1.4;if(e.airborne||e.speed>V0*n)return;let i=Number.isFinite(e.groundHeight)?e.groundHeight:e.position.y,s=this.stairs.wallPush(e.position,this.stairs.toeFront+this.stairs.heelBack,this.backOff,i);s<=0||this.body.drift.copy(this.backOff).multiplyScalar(Math.min(k0*n*t,s)/s)}speedForStep(t){let e=0,n=this.config.runSpeed;for(let i=0;i<20;i++){let s=(e+n)/2;s/this.gait.stepFrequencyFor(s)>t?n=s:e=s}return e}slopeSpeedLimit(t){let e=this.config,n=this.body.state;if(n.airborne||this.jumping.phase!=="GROUNDED"||!Number.isFinite(n.groundHeight))this.stepSlope=this.plannedSlope=0,this.slopeFrom.x=Number.NaN;else if(Number.isNaN(this.slopeFrom.x))this.slopeFrom.set(n.position.x,n.groundHeight,n.position.z);else{let p=Math.hypot(n.position.x-this.slopeFrom.x,n.position.z-this.slopeFrom.z);if(p>=a0*e.stepLength){let f=n.groundHeight-this.slopeFrom.y,g=p*Math.tan(Math.min(e.maxSlope,60)*Math.PI/180);this.stepSlope=f>e.maxStepUp+g||f<-e.maxStepDown-g?0:f/p,this.slopeFrom.set(n.position.x,n.groundHeight,n.position.z)}else n.speed<jt*e.walkSpeed&&(this.stepSlope=0)}let i=n.airborne?0:this.stairs.slopeAhead(n.position,n.travel),s=n.groundUp>o0?this.stairs.blend:0,r=Math.tan(Math.min(e.maxSlope,60)*Math.PI/180)+e.maxStepUp/e.stepLength,o=Math.abs(this.plannedSlope)>r?0:this.plannedSlope,a=this.stepSlope;for(let p of[o,i])Math.abs(p)>Math.abs(a)&&(a=p);let l=a*(1-s);this.groundSlope+=(l-this.groundSlope)*(1-Math.exp(-t/l0));let c=e0*(this.groundSlope>0?e.maxStepUp:e.maxStepDown),h=Math.abs(this.groundSlope),u=h>.001&&c>0?this.speedForStep(c/h):Number.POSITIVE_INFINITY;return u>=e.runSpeed&&(u=Number.POSITIVE_INFINITY),u>this.slopeLimit&&(u=this.slopeLimit+Ul*e.acceleration*t),this.slopeLimit=u>=e.runSpeed?Number.POSITIVE_INFINITY:u,this.slopeLimit}stairSpeedLimit(t){let e=this.stairs,n=Number.POSITIVE_INFINITY;if(e.run>0&&e.blend>0){let c=this.speedForStep(e.run),h=e.stairsAhead(this.body.state.position);n=Number.isFinite(h)?Math.sqrt(c*c+this.config.deceleration*Math.max(h,0)):this.config.runSpeed+(c-this.config.runSpeed)*e.blend}e.gapWait&&(n=Math.min(n,e.gapWaitSpeed)),e.gapCrossing&&(n=Math.min(n,Math.max(this.body.state.speed,e.gapWaitSpeed))),n>this.stairLimit&&(n=this.stairLimit+Ul*this.config.acceleration*t),this.stairLimit=n>=this.config.runSpeed?Number.POSITIVE_INFINITY:n;let i=this.body.state;if(this.onLedge()&&this.ledgePath.ledge)return n;let s=this.turnDirection.copy(i.travel).applyAxisAngle(It,this.body.headingTarget-i.heading),r=e.toeFront+e.heelBack,o=Number.isFinite(i.groundHeight)?i.groundHeight:i.position.y,a=Math.min(this.narrowRoom(i.travel),this.narrowRoom(s)),l=Math.min(e.wallAhead(i.position,i.travel,r,o),e.wallAhead(i.position,s,r,o),a,e.steepAhead(i.position,i.travel,r),e.steepAhead(i.position,s,r));if(Number.isFinite(l)){let c=Math.max(l,0);n=Math.min(n,Math.sqrt(this.config.deceleration*c))}return n}updateStairDescent(t){let e=this.body.state,n=Math.min(Math.max(-this.stairs.slope(e.position,e.travel)/t0,0),1);this.stairDescent+=(n-this.stairDescent)*(1-Math.exp(-t/ro)),this.gait.minFrequency=$g*this.stairDescent}syncPlacementConfig(){this.placementConfig.castHeight=this.config.footProbeHeight,this.placementConfig.castDepth=this.config.footProbeDepth,this.placementConfig.toeTolerance=this.config.footProbeTolerance}predictTravel=(t,e)=>{let n=this.body.predict(t,e,this.predictVelocity),i=e.length();return i>this.travelLimit&&e.multiplyScalar(this.travelLimit/i),n};predictVelocity=new m;touchMotion(t=0){let e=this.body.state;return{dt:t,forward:e.forward,velocity:e.velocity,climb:this.climb,allowed:!e.airborne&&this.jumping.phase==="GROUNDED"&&this.gait.blend<cx&&this.ledgeBlend<=0,still:this.gait.mode==="idle",position:e.position,turnRate:e.turnRate,predict:this.predictTravel}}ikError(t){return this.legs[t].result?.error??0}updateGaitMode(t){if(this.jumping.phase==="TAKEOFF"&&this.jumping.standingTakeoff&&this.gait.mode==="idle")return;if(this.sticking){if(this.speed>jt*this.config.walkSpeed&&this.jumping.phase==="LANDING")return;this.sticking=!1,this.body.brakeBoost=1}if(this.targetSpeed>0&&this.body.speedLimit>0||this.speed>jt*this.config.walkSpeed||this.body.isTurning()){this.setGaitMode("walk");return}this.gait.mode==="idle"?this.feetSettledIdle(t)||this.setGaitMode("walk"):this.gait.doubleSupport()&&this.feetSettled()&&this.setGaitMode("idle")}feetSettled(){let t=this.config,e=t.idleTurnThreshold*Math.PI/180,n=this.body.state.forward,i=wg*t.stepLength,s=this.stillSteps<Rx?Ex*Y(this.balance):0,r=t.idleStepThreshold*(1-s),o=this.onNarrowPath(),a=0;for(let l of at){let c=!1,h=this.planner.settleError(this.feet[l],this.settleOffset,(g,x)=>{this.onLedge()?this.keepOnLedge(g)&&this.planner.placeLanding(l,g,0,g,x):o?this.keepOnPath(g,0):c=this.planStairLanding(l,this.feet[l].planted,0,g,x,!1)}),u=this.settleOffset.dot(n),p=Math.sqrt(Math.max(h.distance*h.distance-u*u,0)),f=c?t.idleStepThreshold:i;if(p>=r||Math.abs(u)>=f||h.angle>=e)return!1;a+=u/2}return Math.abs(a)<Math.max(i/2,t.idleStepThreshold)}feetSettledIdle(t){let e=this.settleCheck,n=this.rig.root.matrixWorld;return e.age+=t,(!e.valid||e.age>=X0||!n.equals(e.root))&&(e.settled=this.feetSettled(),e.valid=!0,e.age=0,e.root.copy(n)),e.settled}setGaitMode(t){if(this.gait.mode!==t)if(this.gait.mode=t,this.settleCheck.valid=!1,t==="idle"){this.landed.left=!1,this.landed.right=!1,this.settleBlend=0;for(let e of at)this.settleFrom[e].position.copy(this.feet[e].position),this.settleFrom[e].rotation.copy(this.feet[e].rotation)}else this.settleBlend=1}beginSwing(t,e){let n=t.swing;n.t=0,n.retargetFrom=1,n.start.copy(t.position),n.startRotation.copy(t.rotation);let i=Math.abs(this.body.state.turnRate),s=this.gait.swingDuration(this.speed,i,this.gait.duty[t.side]),r=this.gait.swingProgress(t.side)*s;if(t.phase==="LIFT")this.liftPose(t,1,n.start,n.startRotation);else if(this.lastFootDt>0){let a=this.tmp.subVectors(t.position,this.footPrevious[t.side]).divideScalar(this.lastFootDt);a.length()<=Lg&&n.start.addScaledVector(a,Math.max(e-r,0))}this.planSwingLanding(t,Math.max(s-r,0),i),this.liftoffTangent(t,s,i),this.swingDetour(t),n.height=this.swingHeight(t);let o=Math.hypot(n.landing.x-t.planted.x,n.landing.z-t.planted.z);this.plannedSlope=o<.2*this.config.stepLength?0:(n.landing.y-t.planted.y)/o}planSwingLanding(t,e,n){let i=t.swing;this.swingIntent[t.side].speed=this.body.targetSpeed,this.swingIntent[t.side].replanned=!1;let s=this.body.predict(e,this.displacement,this.landingVelocity),r=Math.max(n,Math.abs(this.body.predictedAngularVelocity)),o=e+this.gait.stanceDuration(this.landingVelocity.length(),r)/2;this.plannedYaw[t.side]=this.body.state.heading+this.body.state.facingOffset+s;let a=s+mt(this.body.predict(o,this.midStanceDisplacement,this.midStanceVelocity)-s,-pc,pc),l=this.landingLead(this.landingVelocity.length());this.planner.planLanding(t.side,this.displacement,this.landingVelocity,l,i.landing,i.landingRotation,s,a);let c=this.standTarget;if(!Number.isNaN(c.x)&&Math.hypot(i.landing.x-c.x,i.landing.z-c.z)<Ax*this.config.stepLength){let p=this.body.state.travel,f=(i.landing.x-c.x)*p.x+(i.landing.z-c.z)*p.z,g=Tx*this.config.stepLength,x=f-mt(f,-g,g);x!==0&&(this.tmp.copy(i.landing).addScaledVector(p,-x),this.planner.placeLanding(t.side,this.tmp,a,i.landing,i.landingRotation))}else if(this.onLedge())this.keepOnLedge(i.landing)&&this.planner.placeLanding(t.side,i.landing,a,i.landing,i.landingRotation);else if(this.onNarrowPath()){let p=this.keepOnPath(i.landing,a);p==="moved"?this.planner.placeLanding(t.side,i.landing,a,i.landing,i.landingRotation):p==="off"&&this.planStairLanding(t.side,i.start,a,i.landing,i.landingRotation)}else this.planStairLanding(t.side,i.start,a,i.landing,i.landingRotation);let u=this.stairs.active?i.landing.y-t.planted.y:0;if(i.dropDelay=0,u<=-this.stairs.edgeHeight){let p=sy(this.stairs.dropFraction(i.start,i.landing));i.dropDelay=mt(p,Og,Ug)}i.end.copy(i.landing),i.endRotation.copy(i.landingRotation),i.heelStrike=Math.abs(u)>=this.stairs.edgeHeight?0:this.heelStrike,i.dropDelay>0&&(i.heelStrike=-Yg),ys(this.legs[t.side].roll,i.end,i.endRotation,i.heelStrike)}probeDirection(){let t=this.body.state.travel;if(!this.narrowPath.narrow)return t;let e=this.narrowPath.across,n=this.narrowAlong.set(e.z,0,-e.x);return n.dot(t)<0&&n.negate(),n.dot(t)>vx?t:n}onNarrowPath(){let t=this.body.state;return this.balance<.5||!this.narrowPath.narrow||!Number.isFinite(t.groundHeight)?!1:Math.abs(t.groundHeight-this.narrowPath.center.y)<Fe/2*this.config.stepLength}narrowDropsAway(t){let e=this.stairs.toeFront+this.stairs.heelBack;return this.narrowPath.dropsAway(t,this.config.maxStepDown,uo*e,this.config.groundProbeHeight)}narrowLine(){let t=this.stairs.toeFront+this.stairs.heelBack;return Math.max(this.narrowPath.width/2-Mx*t,0)}narrowRoom(t){if(!this.onNarrowPath())return Number.POSITIVE_INFINITY;let e=this.narrowPath,n=t.x*e.across.x+t.z*e.across.z;if(Math.abs(n)<Sx)return Number.POSITIVE_INFINITY;let i=Math.sign(n);if(!this.narrowDropsAway(i))return Number.POSITIVE_INFINITY;let s=this.body.state,r=this.narrowLine()+i*e.offset(s.position),o=this.stairs.toeFront+this.stairs.heelBack;return s.speed<jt*this.config.walkSpeed&&r<wx*o?0:r/Math.abs(n)}keepOnPath(t,e){let n=this.narrowPath,i=n.across,s=this.footAxis.copy(this.body.state.forward).applyAxisAngle(It,e),r=s.x*i.x+s.z*i.z,o=uo*(this.stairs.toeFront+this.stairs.heelBack)*Math.sqrt(Math.max(1-r*r,0))/2,a=-this.stairs.heelBack*r,l=this.stairs.toeFront*r,c=Math.min(a,l)-o,h=Math.max(a,l)+o,u=n.width/2,p=-u-c,f=u-h;p>f&&(p=f=(p+f)/2),p=Math.min(p,-o),f=Math.max(f,o);let g=-n.offset(t),x=mt(g,p,f)-g;return x===0?"on":this.narrowDropsAway(-Math.sign(x))?(t.addScaledVector(i,x),"moved"):"off"}planStairLanding(t,e,n,i,s,r=!0){let o=this.feet[t==="left"?"right":"left"],a=this.planner.placement(t),l=this.planner.placement(o.side).ankleHeight,c=_=>_>0?_/this.gait.stepFrequencyFor(_)+_*_/this.config.deceleration+this.stairs.toeFront+this.stairs.heelBack:0,h=this.body.state.speed,u=Math.max(h,h>0?this.body.targetSpeed:0),p=u>0?u/this.gait.stepFrequencyFor(u):0,f=c(u),g=this.stairs.planLanding(e,o.planted,o.planted.y-l,i,a.state,a.ankleHeight,this.landingDirection.copy(this.body.state.forward).applyAxisAngle(It,n),this.turnCenter(this.stairCenter),this.tmp,r,f,p,c(h));g&&this.planner.placeLanding(t,this.tmp,n,i,s);let x=o.planted.y-l,y=g;this.stairs.crossDip(e,o.planted,x,i,a.ankleHeight,this.landingDirection,this.tmp)&&(this.planner.placeLanding(t,this.tmp,n,i,s),y=!0);let b=this.body.state.speed<_0*this.config.walkSpeed?this.body.state.position:null;return r&&this.stairs.firmLanding(e,o.planted,x,i,a.state,a.ankleHeight,this.landingDirection,this.tmp,b)&&(this.planner.placeLanding(t,this.tmp,n,i,s),y=!0),y}turnCenter(t){let e=this.body.state,n=e.angularVelocity/Math.max(e.speed,jt*this.config.walkSpeed),i=this.config.stepLength;if(Math.abs(n)*Kg*i<1)return null;let s=Math.max(1/Math.abs(n),jg*i)*Math.sign(n);return t.set(e.position.x+e.travel.z*s,0,e.position.z-e.travel.x*s)}followTurn(t,e){let n=t.swing;if(n.t>.92||!(e>0))return;let i=Math.abs(this.body.state.turnRate),s=(1-n.t)*this.gait.swingDuration(this.speed,i,this.gait.duty[t.side]),r=this.body.state,o=r.heading+r.facingOffset+this.body.predict(s,this.turnMove,this.turnVelocity),a=this.plannedYaw[t.side];if(Math.abs(ft(o-a))<.04)return;let l=1-Math.exp(-e*28),c=this.turnOld;c.end.copy(n.end),c.endRotation.copy(n.endRotation),c.landing.copy(n.landing),c.landingRotation.copy(n.landingRotation),this.planSwingLanding(t,s,i),n.end.lerpVectors(c.end,n.end,l),n.landing.lerpVectors(c.landing,n.landing,l),n.endRotation.slerpQuaternions(c.endRotation,this.qPivot.copy(n.endRotation),l),n.landingRotation.slerpQuaternions(c.landingRotation,this.qPivot.copy(n.landingRotation),l),this.plannedYaw[t.side]=a+ft(o-a)*l}plannedYaw={left:0,right:0};turnMove=new m;turnVelocity=new m;turnOld={end:new m,endRotation:new F,landing:new m,landingRotation:new F};keepStride(t){let e=this.gait.blend;if(e<=0)return;let n=this.body.state,i=(t.x-n.position.x)*n.travel.x+(t.z-n.position.z)*n.travel.z,s=-ty,r=ey,o=.06,a=i;i<s?a=s-o*(1-Math.exp(-(s-i)/o)):i>r&&(a=r+o*(1-Math.exp(-(i-r)/o))),t.x+=(a-i)*e*n.travel.x,t.z+=(a-i)*e*n.travel.z}keepUnderHip(t,e){let n=this.body.state,i=t==="left"?1:-1,s=n.forward.z,r=-n.forward.x,o=(this.planner.widthOverride??this.planner.naturalStepWidth())/2,a=1-Y(n.speed/(.6*this.config.walkSpeed)),l=Math.abs(Math.sin(n.facingOffset))*.3+a*.08,c=((e.x-n.position.x)*s+(e.z-n.position.z)*r)*i,h=o+ny+l,u=o-iy-l,p=c;c>h?p=h+xs*(1-Math.exp(-(c-h)/xs)):c<u&&(p=u-xs*(1-Math.exp(-(u-c)/xs))),p!==c&&(e.x+=(p-c)*s*i,e.z+=(p-c)*r*i)}retargetSwing(t){let e=t.swing,n=this.swingIntent[t.side];if(n.replanned||e.t>mx||this.gait.blend>0||Math.abs(n.speed-this.body.targetSpeed)/this.config.walkSpeed<gx)return;e.previousEnd.copy(e.end),e.previousEndRotation.copy(e.endRotation);let i=e.end.y>e.start.y,s=Math.abs(this.body.state.turnRate),r=this.gait.swingDuration(this.speed,s,this.gait.duty[t.side]);this.planSwingLanding(t,(1-e.t)*r,s),n.replanned=!0,e.retargetFrom=e.t,e.end.y>e.start.y!==i&&(e.end.y=e.previousEnd.y)}liftCurve(t){let e=Y(t);return e+(t*t-e)*(1-this.gait.blend)}liftPose(t,e,n,i){return n.copy(t.planted),i.copy(t.plantedRotation),this.pivotStanceFoot(t.side,n,i),this.legs[t.side].roll.roll(n,i,"toe",Math.max(this.heelLift*this.liftCurve(e),this.pushOff[t.side])),n}canPushOff(t){let e=this.feet[t];if(e.phase!=="LIFT"||this.stairs.blend<=0)return!1;let n=this.feet[t==="left"?"right":"left"];return(n.phase==="SWING"?n.swing.landing:n.planted).y-e.planted.y>=this.stairs.edgeHeight}updateCrouchLift(t){let e=s=>this.feet[s].planted.y-this.legs[s].ankleHeight,n=Math.abs(e("left")-e("right"));for(let s of at)this.feet[s].phase==="SWING"&&(n=Math.max(n,this.swingClimb[s]-e(s==="left"?"right":"left")));let i=Math.min(ex*n,nx*this.config.crouchDepth);this.crouchLift+=(i-this.crouchLift)*(1-Math.exp(-ix*t))}crouchHeel(t,e){let n=this.config,i=Y(this.crouch),s=this.feet[t],r=Math.abs(n.crouchStagger)/2,o=0;if(r>1e-6&&this.crouchStopping&&(s.phase==="PLANTED"||s.phase==="LIFT")){let l=this.feet[t==="left"?"right":"left"].planted,c=this.body.state.forward,h=((l.x-s.planted.x)*c.x+(l.z-s.planted.z)*c.z)/2;o=i*n.crouchHeelLift*tt*mt(h/r,0,1)}let a=Z0*e;return this.crouchHeelAngle[t]+=mt(o-this.crouchHeelAngle[t],-a,a),this.crouchHeelAngle[t]}pushOffPose(t,e,n,i){n.copy(t.planted),i.copy(t.plantedRotation),this.pivotStanceFoot(t.side,n,i),this.legs[t.side].roll.roll(n,i,"toe",e)}pushOffStairs(t){for(let e of at){if(!this.canPushOff(e))continue;let n=this.feet[e],i=K(this.legs[e].ik.leg.thigh,this.pushHip),s=this.pelvis.maxLegReach(e,t)*Jg;if(i.distanceTo(n.position)<=s)continue;let r=this.toeBend[e],o=Ol;for(let a=0;a<12;a++){let l=(r+o)/2;this.pushOffPose(n,l,this.pushPosition,this.pushRotation),i.distanceTo(this.pushPosition)>s?r=l:o=l}this.pushOffPose(n,o,n.position,n.rotation),this.toeBend[e]=o,this.liftoffToeBend[e]=o,this.pushOff[e]=o}}liftoffTangent(t,e,n){let i=t.swing.startTangent;i.set(0,0,0);let s=this.gait.liftPhase(t.side)/this.gait.cycleFrequency(this.speed,n);if(!(s>0))return;let r=.001;this.liftPose(t,1,i,this.sampleRot),i.sub(this.liftPose(t,1-r,this.samplePos,this.sampleRot)).multiplyScalar(e/(r*s));let o=Cg*t.swing.start.distanceTo(t.swing.end);i.length()>o&&i.setLength(o),i.multiplyScalar(Math.max(this.facingCos,0))}swingDetour(t){let e=t.swing;e.detour.set(0,0,0);let n=this.feet[t.side==="left"?"right":"left"];if(n.phase==="SWING"||(this.narrowDetour(t,n),Math.abs(ft(this.footYaw(t.side,e.endRotation)-this.footYaw(t.side,e.startRotation)))<px))return;let s=this.tmp.copy(this.legs[n.side].roll.toeLocal).applyQuaternion(n.plantedRotation).multiplyScalar(.5).add(n.planted),r=e.end.x-e.start.x,o=e.end.z-e.start.z,a=r*r+o*o;if(a<1e-8)return;let l=mt(((s.x-e.start.x)*r+(s.z-e.start.z)*o)/a,0,1);if(l<.2||l>.8)return;let c=e.start.x+r*l-s.x,h=e.start.z+o*l-s.z,u=Math.hypot(c,h),p=dx*this.config.stepLength;if(u>=p)return;let f=t.side==="left"?-1:1,g=this.body.state.forward,x=-g.z*f,y=g.x*f,b=c*x+h*y,_=Math.sqrt(Math.max(u*u-b*b,0)),S=Math.sqrt(Math.max(p*p-_*_,0))-b;if(S<=0)return;let v=Math.min(S/Math.sin(Math.PI*l)**2,dc*this.config.stepLength);v>e.detour.length()&&e.detour.set(x*v,0,y*v)}narrowDetour(t,e){let n=Y(this.balance);if(n<=0)return;let i=t.swing,s=e.planted,r=i.end.x-i.start.x,o=i.end.z-i.start.z,a=r*r+o*o;if(a<1e-8)return;let l=mt(((s.x-i.start.x)*r+(s.z-i.start.z)*o)/a,0,1);if(l<.2||l>.8)return;let c=t.side==="left"?-1:1,h=this.body.state.forward,u=-h.z*c,p=h.x*c,f=(i.start.x+r*l-s.x)*u+(i.start.z+o*l-s.z)*p,g=yx*this.config.stepLength-f;if(g<=0)return;let x=n*Math.min(g/Math.sin(Math.PI*l)**2,dc*this.config.stepLength);i.detour.set(u*x,0,p*x)}updateNarrow(t){let e=this.config,n=this.body.state;if(!(e.narrowWidth>0))this.narrowPath.reset();else if(!n.airborne&&(this.narrowProbe-=t,this.narrowProbe<=0)){let u=this.gait.mode!=="idle"||n.speed>jt*e.walkSpeed;this.narrowProbe=u?gc:xc;let p=Number.isFinite(n.groundHeight)?n.groundHeight:n.position.y,f=this.probeDirection();this.narrowPath.probe({forward:f,point:this.tmp.copy(n.position).addScaledVector(f,Math.max(fc*e.stepLength,mc*n.speed)),ground:p,width:e.narrowWidth,drop:Fe*e.stepLength,rayHeight:e.groundProbeHeight,levelAhead:this.stairs.active})}let i=this.narrowPath.onPath(n.position,this.probeDirection())?1:0,s=e.narrowRate*t;this.balance+=mt(i-this.balance,-s,s);let r=Y(this.balance),o=this.crouchFeet*e.crouchStepWidth;if(r<=0){this.planner.widthOverride=this.planner.naturalStepWidth()*(1-Qx*this.gait.blend)+o;return}let a=this.planner.naturalStepWidth()+o,l=uo*(this.stairs.toeFront+this.stairs.heelBack),c=1-Y(Math.min(n.speed,this.body.targetSpeed)/(oc*e.walkSpeed)),h=e.narrowStepWidth+Math.max(l-e.narrowStepWidth,0)*c;this.planner.widthOverride=a+(h-a)*r}centerOnPath(t,e){let n=this.planner.landingShift,i=this.body.state;if(e<=0||!this.narrowPath.narrow||i.airborne){n.set(0,0,0);return}let s=this.narrowPath.across,r=this.config.narrowWidth/2,o=mt(this.narrowPath.offset(i.position),-r,r);n.copy(s).multiplyScalar(o*e);let a=mt(i.speed/this.config.narrowMaxSpeed,0,1),l=o*e*a*(1-Math.exp(-yc*t));if(this.body.drift.addScaledVector(s,l),!this.onNarrowPath())return;let c=-this.narrowPath.offset(i.position),h=c+this.body.drift.dot(s)+i.velocity.dot(s)*t,u=Math.sign(h),p=this.narrowLine();if(Math.abs(h)<=p||!this.narrowDropsAway(u))return;let f=Math.abs(c),g=f>p?f-(f-p)*(1-Math.exp(-yc*t)):p;Math.abs(h)>g&&this.body.drift.addScaledVector(s,-u*(Math.abs(h)-g))}updateLedge(t){let e=this.config,n=this.body,i=n.state;if(!(e.ledgeWidth>0)||this.balance>0)this.ledgePath.reset();else if(!i.airborne&&(this.ledgeProbe-=t,this.ledgeProbe<=0)){let S=this.gait.mode!=="idle"||i.speed>jt*e.walkSpeed;this.ledgeProbe=S?gc:xc;let v=Number.isFinite(i.groundHeight)?i.groundHeight:i.position.y,M=i.travel;!S&&!this.ledgePath.ledge&&(this.ledgeIdleAcross=!this.ledgeIdleAcross,this.ledgeIdleAcross&&(M=this.ledgeAlong.set(i.forward.z,0,-i.forward.x)));let T=S?Math.max(fc*e.stepLength,mc*i.speed):0;this.ledgePath.probe({forward:M,point:this.tmp.copy(i.position).addScaledVector(M,T),ground:v,width:e.ledgeWidth,drop:e.maxStepDown,wall:Math.min(Cn*e.stepLength,e.groundProbeHeight),rayHeight:e.groundProbeHeight})}let s=this.ledgePath.onLedge(i.position,i.travel)&&!(this.ledgeFaced&&this.leavesLedge());this.ledgeOn&&!s&&this.ledgeFaced?(this.ledgeLeaving=Gx,this.ledgeExitLimit=e.ledgeMaxSpeed):s||this.ledgeExitLimit>=Math.max(n.targetSpeed,i.speed)+.01?(this.ledgeLeaving=0,this.ledgeExitLimit=Number.POSITIVE_INFINITY):this.ledgeLeaving<=0&&(this.ledgeExitLimit+=Wx*e.acceleration*t),this.ledgeOn=s;let r=e.ledgeRate*t;this.ledgeBlend+=mt((s?1:0)-this.ledgeBlend,-r,r);let o=Y(this.ledgeBlend);if(o>0){this.gait.minFrequency=Math.max(this.gait.minFrequency,Ix*o);let S=this.planner.widthOverride??this.planner.naturalStepWidth(),v=Math.min(i.speed,e.ledgeMaxSpeed),M=e.ledgeStepWidth+(v>0?v/this.gait.cycleFrequency(v)/2:0);this.planner.widthOverride=S+(M-S)*o}if(n.shiftScale=1+(Px-1)*o,!s)return n.headingOverride=Number.NaN,n.facingTarget=n.facingWanted,i.facingOffset===0&&(this.ledgeFaced=!1),!1;let a=this.ledgePath.out;!this.ledgeFaced||this.ledgeFacing.dot(a)<Mc?(this.ledgeFacing.copy(a),this.wallSamples.fill(Number.NEGATIVE_INFINITY),this.ledgeFaced=!0):this.ledgeBlend<1&&this.ledgeFacing.lerp(a,1-Math.exp(-t/Yx)).normalize();let l=this.ledgeFacing,c=this.ledgeAlong.set(l.z,0,-l.x),u=this.wanted.copy(i.travel).applyAxisAngle(It,n.targetHeading-i.heading).dot(c),p=i.travel.dot(c),f=Math.abs(u)<Vx?0:Math.sign(u),g=f===0,x=f!==0?f:Math.sign(p)||1;f!==0&&Math.abs(p)>.7&&Math.sign(p)!==f&&(i.speed>jt*e.walkSpeed?(g=!0,x=Math.sign(p)):n.reverseTravel()),x<0&&c.negate();let y=this.ledgePath.out,b=this.ledgeTravel.set(y.z,0,-y.x);b.dot(c)<0&&b.negate();let _=b.dot(c)>Mc?b:c;return n.headingOverride=i.heading+Ac(i.travel,_),(i.facingOffset!==0||i.speed<=qx*e.ledgeMaxSpeed)&&(n.facingTarget=Ac(_,l)),g&&this.ledgeBlend>.5}leavesLedge(){let t=this.body.state,e=this.config;if(!(this.body.targetSpeed>0)||!Number.isFinite(t.groundHeight))return!1;let n=this.ledgeFacing,i=this.ledgeExitAlong.set(n.z,0,-n.x),s=this.ledgeExit.copy(t.travel).applyAxisAngle(It,this.body.targetHeading-t.heading),r=Math.abs(s.x*i.z-s.z*i.x);if(s.dot(n)<=0||r<Math.sin(Xx))return!1;let o=Number.isFinite(this.ledgePath.width)?this.ledgePath.width:e.ledgeWidth,a=Math.min((o+kx*e.stepLength)/r,Hx*e.stepLength),l=t.groundHeight,c=this.ledgeExitProbe.copy(t.position).addScaledVector(s,a);if(c.y=l+e.groundProbeHeight,this.ledgeRays.count++,!this.detector.castDown(c,e.groundProbeHeight+e.maxStepDown,this.sampleHit))return!1;let h=this.sampleHit.point.y;return h>=l-e.maxStepDown&&h<=l+e.maxStepUp}onLedge(){return this.ledgeBlend>.5&&this.ledgeFaced}keepBackToWall(t,e){let n=this.body.state,i=1-Math.exp(-t/Bx),s=0,r=0;if(e>0&&this.ledgeFaced&&!n.airborne){let o=Number.isFinite(n.groundHeight)?n.groundHeight:n.position.y,a=this.ledgeFacing,l=this.wallSample;this.wallSample=(l+1)%6;let[c,h]=this.backBand[l<3?"hips":"chest"],u=bc*this.config.stepLength,p=K(this.rig.hips,this.wanted).addScaledVector(n.forward,this.ledgeHipBack),f=p.x*a.x+p.z*a.z;p.x+=a.z*(l%3-1)*_c*this.config.stepLength,p.z-=a.x*(l%3-1)*_c*this.config.stepLength;let g=this.wallSamples;g[l]=f-this.ledgePath.wallDistance(p,a,o+c,o+h,u,f-g[l],this.ledgeRays);let x=f-Math.max(g[0],g[1],g[2])-this.backDepth.hips,y=f-Math.max(g[3],g[4],g[5])-this.backDepth.chest,b=Math.min(x,y);if(Number.isFinite(b)){let _=b>0?Y(Math.max(n.forward.dot(a),0)):1;this.body.drift.addScaledVector(a,-b*e*_*(1-Math.exp(-Ux*t)));let S=(this.backBand.chest[0]+this.backBand.chest[1]-this.backBand.hips[0]-this.backBand.hips[1])/2,v=Number.isFinite(y)?y-b:0;r=Number.isFinite(x)?Math.min(x-b,zx*this.config.stepLength):0,s=mt(Math.atan2(r-v,S),-Sc,Sc)}}else this.wallSamples.fill(Number.NEGATIVE_INFINITY);this.ledgeLean+=(s*e-this.ledgeLean)*i,this.ledgeHipBack+=(r*e-this.ledgeHipBack)*i}braceOnWall(t){let e=this.body.state,n=this.handWallSide;this.handWallSide=n==="left"?"right":"left";let i=t>0&&this.ledgeFaced&&!e.airborne;for(let s of at){if(!i){this.handWall[s]=Number.NEGATIVE_INFINITY,this.touch.brace(s,this.handAt,It,It,0);continue}let r=this.ledgeFacing,o=this.config.stepLength,a=s==="right"?1:-1,l=this.handRight.crossVectors(r,It).normalize(),c=K(this.rig.hips,this.handAt).addScaledVector(l,a*Fx*o);c.y+=Dx*o;let h=c.x*r.x+c.z*r.z;if(s===n){let f=Ox*o,g=bc*o;this.handWall[s]=h-this.ledgePath.wallDistance(c,r,c.y-f,c.y+f,g,h-this.handWall[s],this.ledgeRays)}let u=this.handWall[s];if(!Number.isFinite(u)){this.touch.brace(s,c,r,It,0);continue}c.addScaledVector(r,u-h);let p=this.handFingers.copy(It).multiplyScalar(-Math.cos(vc)).addScaledVector(l,a*Math.sin(vc));this.touch.brace(s,c,r,p,t)}}keepOnLedge(t){let e=this.ledgePath,n=e.fromWall(t),i=this.stairs.heelBack+po,s=Math.max(e.width-this.stairs.toeFront-po,i),r=mt(n,i,s);return r===n?!1:(t.addScaledVector(e.out,r-n),!0)}swingHeight(t){let e=this.gait.mix(this.config.stepHeight,this.gait.run(this.config.jogStepHeight,this.config.runStepHeight))*(1-(1-Lx)*Y(this.ledgeBlend)),n=(this.balance>.5||this.narrowPath.narrow)&&Math.abs(t.swing.landing.y-t.planted.y)<this.stairs.edgeHeight;if(this.swingGround[t.side]=Math.max(t.swing.start.y,t.swing.landing.y)-this.legs[t.side].ankleHeight,this.swingClimb[t.side]=t.swing.landing.y-this.legs[t.side].ankleHeight,this.stairs.active&&!n)return e+Math.min(this.stairSwingExtra(t,e),this.config.maxExtraStepHeight);let i=this.legs[t.side].roll,s=Dl,r=[],o=[];r.push(0),o.push(-1/0);for(let c=1;c<=s;c++){hs(t.swing,c/s,e,this.samplePos,this.sampleRot,1-this.gait.blend,this.gait.pace);let h=this.tmp.copy(i.toeLocal).applyQuaternion(this.sampleRot).add(this.samplePos);r.push(h.y),h.y+=1,o.push(this.detector.castDown(h,3,this.sampleHit)?this.sampleHit.point.y:-1/0)}this.swingGround[t.side]=Math.max(this.swingGround[t.side],...o),this.swingClimb[t.side]=Math.max(this.swingClimb[t.side],...o);let a=0;for(let c=1;c<s;c++){let u=Math.max(o[c],o[c+1])+this.config.toeClearance-r[c];u>0&&(a=Math.max(a,u/Math.max(us(c/s,1-this.gait.blend),.05)))}let l=mt(this.facingCos,0,1);return e+Math.min(a,this.config.maxExtraStepHeight*(.06+.94*l*l))}stairSwingExtra(t,e){let n=this.legs[t.side].roll,i=this.stairs.profile,s=Dl,r=1-this.gait.blend,o=this.stairs.edgeHeight,a=t.swing,l=Math.abs(a.landing.y-t.planted.y)<o?Math.max(a.landing.y,t.planted.y)-this.planner.placement(t.side).ankleHeight+o:Number.NEGATIVE_INFINITY,c=Math.abs(a.landing.y-a.start.y)>=Fg*this.config.maxStepUp?i.treadIndex(i.along(a.landing)):-1,h=this.sampleAxis.subVectors(n.toeLocal,n.heelLocal),u=this.stairs.toeFront-h.length();h.normalize();let p=this.solePoints;p[0].copy(n.heelLocal).addScaledVector(h,-this.stairs.heelBack),p[1].copy(n.toeLocal),p[2].copy(n.toeLocal);let f=0;for(let g=0;g<p.length;g++){let x=Number.NaN,y=0,b=-1;for(let _=1;_<=s;_++){hs(a,_/s,e,this.samplePos,this.sampleRot,r,this.gait.pace);let S=this.tmp.copy(p[g]).applyQuaternion(this.sampleRot).add(this.samplePos),v=i.along(S);if(g===2){let T=this.tipDirection.copy(h).applyQuaternion(this.sampleRot).setY(0),A=T.length(),I=i.tangent(v,this.stairTangent);A>1e-6&&(v+=u*(T.x*I.x+T.z*I.z)/A/i.pathScale(S))}let M=i.treadIndex(v);if(!Number.isNaN(x)){let T=M>=0&&M===b&&M===c,A=i.maxHeight(x,v),I=A+(T?0:this.config.toeClearance)-y;I>0&&A>=l&&(f=Math.max(f,I/Math.max(us((_-1)/s,r),.05)))}x=v,y=S.y,b=M}}return f}landingLead(t){let e=this.gait.runFactor(t),n=Math.min(Math.max(this.config.heelLiftAngle/W0,0),1),i=1-(1-this.config.walkLandingLead)*n,s=i+(this.config.runLandingLead-i)*e;return t*this.gait.stanceDuration(t)*s/2+this.config.ankleBack*e}updateGapJump(){let t=this.body.state,e=this.config;if(this.leap.pending||this.jumping.phase!=="GROUNDED"||t.airborne||(this.stairs.leaping=!1,t.speed<=ps*e.walkSpeed&&(this.leapRefused=!1),!(e.maxGapJump>0||e.maxGapJumpRun>0)||!(this.targetSpeed>0))||this.ledgeBlend>0||this.balance>0||this.crouch>0)return;let n=Number.isFinite(t.groundHeight)?t.groundHeight:t.position.y,i=this.gapAhead,s=this.stairs.heelBack+this.stairs.toeFront;if(t.speed>p0*e.walkSpeed){if(this.lookedOffHeading=Number.NaN,this.leapRefused)return;let f=this.leapStep(t.speed)+t.speed*t.speed/e.deceleration+e.stepLength;if(!this.stairs.gapAhead(t.position,t.travel,n,f,i)||!this.leapFor((1+fs)*s+i.width,i.far-n,t.speed,this.leapMost(t.position,t.travel,i)))return;this.stairs.leaping=!0;let g=this.leapUnchecked;this.leapUnchecked=null,g&&this.feet[g].phase==="PLANTED"&&this.leapFrom(g);return}if(this.gait.mode!=="idle"&&this.heldTime<v0||t.speed>ps*e.walkSpeed)return;let r=this.body.headingTarget,o=this.tmp.copy(t.travel).applyAxisAngle(It,r-t.heading);if(Math.abs(ft(r-this.lookedOffHeading))<y0||(this.lookedOffHeading=r,this.stairs.lookBeforeSetting(t.position,n,o,Math.max(this.stairs.jumpWidth,e.maxGapStep)+2*s+e.stepLength)),!this.stairs.gapJump(t.position,o,n,i))return;let a=i.edge+i.width+fs*s,l=Math.min(Math.max(Math.sqrt(e.gravity*a/2),c0*e.jumpSpeed),e.jumpSpeed),c=l*l-2*e.gravity*(i.far-n);if(!(c>0))return;let h=(l+Math.sqrt(c))/e.gravity,u=_e(e,{speed:0,intent:{height:l*l/(2*e.gravity),distance:a},rise:i.far-n});this.jumping.request(Number.NaN,u)&&(this.jumping.crouchScale=1,this.rollLeap(),this.leap.pending=!0,this.leap.oneFoot=!1,this.leap.up=l,this.leap.speed=a/h,this.leap.heading=r,this.leap.ground=i.far)}leapFor(t,e,n,i=Number.POSITIVE_INFINITY){let s=this.config,r=s.gravity,o=s.jumpSpeed*1.25,a=o*o-2*r*e;if(!(a>0))return!1;let l=(o+Math.sqrt(a))/r,c=Math.max(n,t/l),h=Math.min(Math.max(n,g0*s.jogSpeed),i);if(c>h)return!1;let u=x=>{let y=t/x;return Math.min(Math.max(e/y+r*y/2,O0*s.jumpSpeed),o)},p=c,f=Number.POSITIVE_INFINITY;for(let x=0;x<=sc;x++){let y=c+(h-c)*x/sc,b=(.6*(y-n))**2+u(y)**2;b<f&&(f=b,p=y)}let g=t/p;return this.leap.time=g,this.leap.up=u(p),this.leap.speed=p,this.leap.reach=Math.min(Math.max(t/(ao*this.pelvis.maxLegReach("left",1)),.5),1),!0}rollLeap(){let t=this.config.variation,e=++this.leapCount,n=s=>t>0?t*this.noise.sample(200+s,e):0,i=this.leapVary;i.lead[0]=Oe*n(0),i.lead[1]=.75*Oe*n(1),i.trail[0]=1.25*Oe*n(2),i.trail[1]=Oe*n(3),i.trailLanding=1.25*Oe*n(4),i.drive[0]=Oe*n(5),i.drive[1]=.75*Oe*n(6),i.side.left=jl*n(7),i.side.right=jl*n(8),i.landing.left=$l*n(9),i.landing.right=$l*n(10),i.lean=N0*n(11);for(let s=0;s<3;s++)i.arm.left[s]=Zl*n(14+s),i.arm.right[s]=Zl*n(17+s);i.elbow.left=Ql*n(20),i.elbow.right=Ql*n(21),i.split=1+P0*n(22),i.tuck=1+L0*n(23),i.tuckSide.left=tc*n(24),i.tuckSide.right=tc*n(25),i.lateSide=n(26)>=0?"left":"right",i.lateTime=t>0?t*ec[0]+ec[1]*Math.abs(n(27)):0}leapStep(t){return t/Math.max(this.gait.stepFrequencyFor(t),.001)}strideFrom(t){let e=this.body.state,n=this.strideJump;if(!n||this.leap.pending||this.jumping.phase!=="GROUNDED"&&this.jumping.phase!=="LANDING")return;let i=this.predictJump(n.intent,!0),s=F0*this.gait.stanceDuration(e.speed);if(!this.jumping.request(s,i))return;this.strideJump=null;let r=Number.isFinite(e.groundHeight)?e.groundHeight:e.position.y;this.jumping.crouchScale=nc,this.rollLeap(),this.leap.pending=!0,this.leap.oneFoot=!0,this.leap.stride=!0,this.leap.airStep=!1,this.leap.lead=this.leap.airStep?t:t==="left"?"right":"left";let o=this.leapFree();this.gait.isStance(o)&&this.feet[o].phase!=="LIFT"&&(this.gait.duty[o]=Math.min(this.gait.duty[o],this.gait.footPhase(o)+.001)),this.leap.heading=e.heading,this.leap.up=i.vy,this.leap.speed=Math.max(e.speed,i.vx),this.leap.ground=r+i.rise,this.leap.time=i.flight,this.leap.reach=Math.min(Math.max(i.distance/(ao*this.pelvis.maxLegReach("left",1)),.5),1)}updateStrideJump(t){let e=this.strideJump;!e||(e.wait+=t,e.wait*this.gait.stepFrequencyFor(this.body.state.speed)<D0&&this.body.state.speed>=cn(this.config))||(this.strideJump=null,!this.body.state.airborne&&this.jumping.request(Number.NaN,this.predictJump(e.intent))&&this.rollLeap())}leapMost(t,e,n){let i=this.stairs.heelBack+this.stairs.toeFront,s=n.edge+n.width,r=this.stairs.firmRun(t.x+e.x*s,t.z+e.z*s,e,n.far,Vl*this.config.stepLength);if(!Number.isNaN(this.stopPoint.x)){let o=(this.stopPoint.x-t.x)*e.x+(this.stopPoint.z-t.z)*e.z-s;o>=0&&(r=Math.min(r,o+i))}return r>=Vl*this.config.stepLength?Number.POSITIVE_INFINITY:Math.sqrt(2*this.config.deceleration*Math.max(r-(1+fs)*i,0))}leapFrom(t){let e=this.body.state;if(this.leap.pending||this.jumping.phase!=="GROUNDED")return;let n=this.feet[t].planted,i=Number.isFinite(e.groundHeight)?e.groundHeight:e.position.y,s=this.stairs.heelBack+this.stairs.toeFront,r=this.gapAhead,o=this.leapStep(e.speed),a=mt(ft(this.body.headingTarget-e.heading),-zl,zl),l=this.leapDirection.copy(e.travel).applyAxisAngle(It,a);if(!this.stairs.gapAhead(n,l,i,o+(1+ms)*this.stairs.toeFront+s,r))return;let c=(n.x-e.position.x)*l.x+(n.z-e.position.z)*l.z,h=Math.min(c+x0*s,c+r.edge-ms*s),u=Math.min(Math.max(h/Math.max(e.speed,.001),kl),m0*this.gait.stanceDuration(e.speed)),p=r.edge+c-e.speed*u,f=this.leapFor(Math.max(p,0)+r.width+fs*s,r.far-i,e.speed,this.leapMost(n,l,r)),g=r.edge-this.stairs.toeFront-ms*s;if(g>0&&e.speed*(1/Math.max(this.gait.stepFrequencyFor(e.speed),.001)+kl)<r.edge+c-ms*s&&(g>=f0*o||!f))return;if(!f||!this.jumping.request(u)){this.leapRefused=!0,this.stairs.leaping=!1;return}this.jumping.crouchScale=nc,this.rollLeap(),this.leap.pending=!0,this.leap.oneFoot=!0,this.leap.stride=!1,this.leap.airStep=r.width>this.config.maxGapJump&&e.speed>=U0*this.config.jogSpeed&&this.leap.time>=B0,this.leap.lead=this.leap.airStep?t:t==="left"?"right":"left";let y=this.leapFree();this.gait.isStance(y)&&(this.gait.duty[y]=Math.min(this.gait.duty[y],this.gait.footPhase(y)+.001)),this.leap.heading=e.heading+a,this.leap.ground=r.far}beginAir(t){if(this.airTime=0,this.landingPrep=0,this.leap.oneFoot&&!Number.isNaN(this.leap.ground)){let e=this.body.timeToLand(this.leap.ground),n=this.pelvis.maxLegReach("left",1);this.leap.split=Math.min(Math.max(this.body.state.speed*e/(ao*n),.5),1)}this.airStartOffset=this.pelvis.offset+Y(this.crouch)*this.config.crouchDepth;for(let e of at){let n=this.air[e];n.start.copy(this.feet[e].position),n.startRotation.copy(this.feet[e].rotation),n.velocity.subVectors(n.start,n.previous).divideScalar(Math.max(t,1e-6)),n.velocity.y=Math.max(n.velocity.y,0);let i=this.jumping.profile;this.jumping.standingTakeoff&&i.vx>i.approach&&n.velocity.addScaledVector(this.body.state.forward,Tg*(i.vx-i.approach))}}updateAirFeet(t){let e=this.body.state;this.airTime+=t;let n=this.body.timeToLand(this.leap.ground),i=this.jumping.profile,s=i.tuckTime,r=Math.min(Math.max((this.airTime-i.tuckDelay)/Math.max(s-i.tuckDelay,1e-6),0),1),o=i.tuckDelay>0?1-(1-r)**2:Y(r);this.landingPrep=Y(1-n/i.landingPrep),this.displacement.copy(e.velocity).multiplyScalar(n);let a=e.position.y-(Number.isNaN(this.leap.ground)?e.groundHeight:this.leap.ground);!this.jumping.profile.stride&&Number.isNaN(this.leap.ground)&&(this.displacement.y=-a);let l=this.landingLead(e.speed)*(this.leap.oneFoot&&!Number.isNaN(this.leap.ground)?R0:1);for(let c of at){let h=this.feet[c],u=this.air[c];h.phase="SWING",this.planner.homePosition(c,this.tmp);let p=i.tuck*(Number.isNaN(this.leap.ground)?1:h0*this.leapVary.tuck)*(this.leap.oneFoot?1:1+this.leapVary.tuckSide[c]);this.tmp.y+=Math.min(p,d0*this.pelvis.maxLegReach(c,1));let f=Math.min(this.airTime/s,1),g=this.airTime>s?s/2:this.airTime-s*(f**3-f**4/2);this.samplePos.copy(u.start).addScaledVector(u.velocity,g);let x=!Number.isNaN(this.leap.ground)&&this.leap.oneFoot,y=c===this.leap.lead;if(x){let v=K(this.rig[c].thigh,this.samplePos2),M=this.pelvis.maxLegReach(c,1),T=Y(Math.min(Math.max(this.leapProgress()*2-1,0),1)),A=this.leapVary,I=Gl[0]+A.trail[0],w=this.leap.stride?Y(this.leapProgress()):1,P=(Hl[0]+A.lead[0])*(this.leap.stride?1-ic[0]*(1-w):1),D=(Hl[1]+A.lead[1])*(this.leap.stride?1+ic[1]*(w-.5):1),L=this.leapFront(c),C=I+(Wl[0]+A.trailLanding-I)*T,N=(q,it)=>L===1?it:L===0?q:q+(it-q)*L,R=N(C,P)*this.leap.split,U=Gl[1]+A.trail[1],E=U+(Wl[1]-U)*T,O=N(E,D),z=(v.x-this.tmp.x)*e.forward.x+(v.z-this.tmp.z)*e.forward.z+R*M;this.tmp.addScaledVector(e.forward,z),this.tmp.y=v.y-O*M,this.tmp.x+=e.forward.z*A.side[c]*M,this.tmp.z-=e.forward.x*A.side[c]*M}let b=1-(1-Math.min(this.airTime/(S0*this.leapVary.split),1))**3;if(h.position.lerpVectors(this.samplePos,this.tmp,x?b:o),h.rotation.copy(u.startRotation),Number.isNaN(this.leap.ground)||this.pointFoot(c,x?Kl[y?0:1]:Kl[2],x?b:o),x&&!y)continue;this.planner.deepLanding=!1,this.planner.planLanding(c,this.displacement,e.velocity,l,h.swing.landing,h.swing.landingRotation),this.planner.deepLanding=!0,(!Number.isNaN(this.leap.ground)||this.jumping.standingTakeoff)&&h.swing.landing.addScaledVector(e.forward,this.leapVary.landing[c]*this.pelvis.maxLegReach(c,1)),this.samplePos.copy(h.swing.landing).sub(this.displacement),this.samplePos.y+=a+this.displacement.y;let _=!this.leap.oneFoot&&c===this.leapVary.lateSide?this.leapVary.lateTime:0,S=_>0?Y(1-(n+_)/i.landingPrep):this.landingPrep;h.position.lerp(this.samplePos,S),h.rotation.slerp(h.swing.landingRotation,S),ys(this.legs[c].roll,h.position,h.rotation,this.jumping.landingRoll()*S)}}land(){this.landingPrep=0,this.jumping.dipScale=Number.isNaN(this.leap.ground)?1:u0,this.jumping.maxDip=Bl*Math.min(this.pelvis.maxLegReach("left",1),this.pelvis.maxLegReach("right",1));for(let f of at){let g=this.feet[f];f===this.leapVary.lateSide&&this.lateOffset.subVectors(g.position,g.swing.landing),g.planted.copy(g.swing.landing),g.plantedRotation.copy(g.swing.landingRotation),g.position.copy(g.planted),g.rotation.copy(g.plantedRotation),g.phase="PLANTED"}let t=this.gait,e=this.config;t.reset(),t.blend=t.runFactor(this.speed),t.pace=t.paceFactor(this.speed);let n=t.dutyFor(t.blend,t.pace),s=this.tmp.subVectors(this.feet.right.planted,this.feet.left.planted).dot(this.body.state.forward)>Zx*this.config.stepLength?"right":"left",r=s==="left"?"right":"left";t.duty[s]=n;let o=Math.min(e.plantFraction,n*.25),a=.5+o,l=t.maxLiftShare(),c=e.liftFraction<=l*(a+e.liftFraction)?a+e.liftFraction:a/(1-l);t.duty[r]=Math.max(n,c),t.duty[s]=Math.max(n,o+t.duty[r]-a+ax),t.phase=Tc(o-t.offsets[s]);let h=this.jumping.profile,u=this.stopPoint,p=!Number.isNaN(u.x)&&Math.hypot(u.x-this.body.state.position.x,u.z-this.body.state.position.z)<this.speed*this.speed/(2*Math.max(e.deceleration,1e-6));if(this.jumping.standingTakeoff&&h.vx>h.approach&&(this.targetSpeed<=h.approach||p)){t.reset(),this.setGaitMode("idle"),this.sticking=!0;let f=this.speed/Math.max(Ag*h.landingTime,.001);this.body.brakeBoost=Math.max(f/Math.max(e.deceleration,1e-6),1),this.jumping.stopLean=Eg*tt*this.speed/Math.max(e.walkSpeed,1e-6)}}leapDrive(t){let e=this.leapFree(),n=this.feet[e];if(n.phase!=="SWING"){this.driveFrom=Number.NaN;return}Number.isNaN(this.driveFrom)&&(this.driveFrom=this.leap.stride?t:0);let i=Y((t-this.driveFrom)/Math.max(1-this.driveFrom,.001)),s=this.body.state.forward,r=K(this.rig[e].thigh,this.samplePos2),o=this.pelvis.maxLegReach(e,1),a=this.samplePos.copy(n.position),l=this.leap.reach;a.addScaledVector(s,(r.x-a.x)*s.x+(r.z-a.z)*s.z+(oo[0]+this.leapVary.drive[0])*l*o);let c=oo[1]+(z0-oo[1])*2*(1-l)+this.leapVary.drive[1];a.y=Math.max(r.y-c*o,n.position.y),n.position.lerp(a,i)}leapFree(){let t=this.leap.lead;return this.leap.airStep?t==="left"?"right":"left":t}leapFront(t){let e=t===this.leapFree()?1:0;if(!this.leap.airStep)return e;let n=this.leapProgress(),i=Number.isNaN(n)?0:Y((n-co[0])/(co[1]-co[0]));return e+(1-2*e)*i}leapProgress(){if(!this.leap.oneFoot||Number.isNaN(this.leap.ground)||!this.body.state.airborne)return Number.NaN;let t=this.body.timeToLand(this.leap.ground);return Math.min(this.airTime/Math.max(this.airTime+t,1e-6),1)}pointFoot(t,e,n){if(!(n>0))return;let i=this.legs[t],s=i.ik.leg,r=this.feet[t],o=K(s.foot,this.ankleFoot),a=this.ankleShin.subVectors(o,K(s.shin,this.ankleToe)).normalize(),l=this.ankleToe.copy(i.roll.toeLocal).applyQuaternion(r.rotation).normalize(),c=this.ankleAxis.crossVectors(a,l);if(c.lengthSq()<1e-10)return;c.normalize();let h=(i.restAnkle+e*tt-a.angleTo(l))*Math.min(n,1);r.rotation.premultiply(this.ankleQ.setFromAxisAngle(c,h))}static leapCurve(t,e,n=.5){return e<=n?t[0]+(t[1]-t[0])*Y(e/n):t[1]+(t[2]-t[1])*Y((e-n)/(1-n))}landLeap(t){this.landingPrep=0;let e=this.leap.lead,n=e==="left"?"right":"left";this.jumping.dipScale=C0,this.jumping.maxDip=Bl*Math.min(this.pelvis.maxLegReach("left",1),this.pelvis.maxLegReach("right",1));let i=this.feet[e];i.planted.copy(i.swing.landing),i.plantedRotation.copy(i.swing.landingRotation),i.position.copy(i.planted),i.rotation.copy(i.plantedRotation),i.phase="PLANTED";let s=this.gait;s.reset(),this.setGaitMode("walk"),s.blend=s.runFactor(this.speed),s.pace=s.paceFactor(this.speed);let r=s.dutyFor(s.blend,s.pace),o=Math.min(this.config.plantFraction,r*.25);s.duty[e]=r,s.duty[n]=.5+o-I0,s.phase=Tc(o-s.offsets[e]),this.landed[e]=!0;let a=this.feet[n];a.planted.copy(i.planted),a.plantedRotation.copy(i.plantedRotation),a.phase="SWING",this.lastFootDt=0,this.beginSwing(a,t)}leapLean(){let t=this.leapProgress();if(Number.isNaN(t))return 0;let e=this.config,n=e.walkLean+(this.gait.run(e.jogLean,e.runLean)-e.walkLean)*this.gait.blend;return(d.leapCurve(M0,t)+this.leapVary.lean*Math.sin(Math.PI*t)-n)*tt}leapArms(t,e){let n=this.leapArmSide,i=this.leapElbowSide,s=this.leapVary,r=this.jumping.armForward(),a=!Number.isNaN(this.leap.ground)&&this.body.state.airborne?Math.min(this.airTime/Math.max(this.airTime+this.body.timeToLand(this.leap.ground),1e-6),1):Number.NaN,l=this.leap.pending&&this.leap.oneFoot&&this.jumping.phase==="TAKEOFF",c=Math.exp(-t/lo),h=Y((this.leap.time-Jl)/(E0-Jl)),u=!0,p=1-w0*this.gait.blend,f=this.leapLimbs;this.leapLimbs=1;for(let g of at){let x=this.leapFront(g),y=x===1?-p:x===0?1:1+(-p-1)*x;if(!Number.isNaN(a)&&this.leap.oneFoot)n[g]=h*(d.leapCurve(ql,a,.35)+y*d.leapCurve(Yl,a,.35)+d.leapCurve(s.arm[g],a,.35)),i[g]=h*(d.leapCurve(Xl,a,.35)-e+s.elbow[g]*Y(Math.min(a/.3,1)));else if(Number.isNaN(a))if(l){this.leapArmsOn||(this.leapArmStart[g]=n[g]);let b=this.leapArmStart[g],_=h*(ql[0]+y*Yl[0]+s.arm[g][0]);n[g]=b+(_-b)*Y(this.jumping.takeoffProgress),i[g]=h*(Xl[0]-e)*Y(this.jumping.takeoffProgress)}else if(this.leapArmsOn){this.leapLimbs=f*c,n[g]=r+(n[g]-r)*c,i[g]*=Math.sqrt(c),u&&=Math.abs(n[g]-r)<.1&&Math.abs(i[g])<.1;continue}else{this.leapLimbs=0,n[g]=r,i[g]=this.leapVary.elbow[g]*this.jumpLimbs;continue}else{let b=Math.sin(Math.PI*a);n[g]=r+s.arm[g][1]*b,i[g]=s.elbow[g]*b}u=!1}this.leapArmsOn=!u}get heelLift(){return this.gait.mix(this.config.heelLiftAngle,this.config.runHeelLiftAngle)*Math.PI/180*this.ledgeRoll*this.facingLift}get heelStrike(){return this.gait.mix(this.config.heelStrikeAngle,this.config.runHeelStrikeAngle)*Math.PI/180*this.ledgeRoll*this.facingStrike}get facingCos(){return Math.cos(this.body.state.facingOffset)}get facingLift(){let t=this.facingCos;return t>0?.35+.65*t:.35+.1*t}get facingStrike(){return this.facingCos>0?this.facingCos:.6*this.facingCos}get ledgeRoll(){return 1-(1-Cx)*Y(this.ledgeBlend)}runHeight(){let t=this.gait.blend;if(t<=0)return 0;let e=this.gait.footPhase("left"),n=this.gait.duty.left/2,i=-Math.cos(4*Math.PI*(e-n));return t*(-this.config.runCrouch+this.config.runBounce*i)}airHeight(){let t=this.airStartOffset*(1-Y(this.airTime/this.jumping.profile.tuckTime)),e=-this.gait.runFactor(this.speed)*this.config.runCrouch;return t+(e-t)*this.landingPrep}stanceKnee(t){let e=this.config,n=e.standKneeBend;if(this.gait.mode!=="idle"&&this.gait.isStance(t)){let i=this.gait.footPhase(t)/this.gait.duty[t],s=i<ds?Y(i/ds):1-Y((i-ds)/(bg-ds)),r=Math.min(this.speed/e.walkSpeed,vg);n+=(e.stanceKneeBend-e.standKneeBend+e.loadingKneeBend*s)*r,n+=_g*Y((i-Ll)/(1-Ll)),n+=(Math.max(n,Qg)-n)*this.stairDescent}return n+=e.ledgeKneeBend*Y(this.ledgeBlend),n*Math.PI/180}pelvisObliquity(){let t=this.gait.supportWeight("left")-this.gait.supportWeight("right");if(this.gait.mode==="idle")return t;let e=Math.cos(2*Math.PI*(this.gait.footPhase("left")-Sg));return t+(e-t)*this.pelvisWave()}pelvisRotation(){let t=this.tmp.subVectors(this.feet.right.position,this.feet.left.position).dot(this.body.state.forward),e=Math.min(Math.max(t/this.config.stepLength,-1),1),n=-Math.cos(2*Math.PI*(this.gait.footPhase("left")+Mg));return e+(n-e)*this.pelvisWave()}pelvisWave(){return Y(this.body.state.speed/(Ig*this.config.walkSpeed))}pelvisTiltWave(){return this.gait.mode==="idle"?0:Math.cos(4*Math.PI*(this.gait.footPhase("left")-Ng))*(1-this.gait.blend)}landingAnticipation(t){let e=this.feet[t];return e.phase!=="SWING"?0:Y((e.swing.t-Fl)/(1-Fl))*(1-this.gait.blend)}swingAnkle(t){let e=this.feet[t],n=e.swing.t,i=this.gait.blend*Y(n/rx)*(1-Y((n-hc)/(1-hc)));if(i<=0)return;let s=this.legs[t],r=s.ik.leg,o=K(r.foot,this.ankleFoot),a=this.ankleShin.subVectors(o,K(r.shin,this.ankleToe)).normalize(),l=s.roll.toeLocal,c=this.ankleToe.copy(l).applyQuaternion(e.rotation).normalize(),h=this.ankleAxis.crossVectors(a,c);if(h.lengthSq()<1e-10)return;h.normalize();let u=ox*(1-Y((n-.15)/.6)),p=(s.restAnkle+u-a.angleTo(c))*i,f=y=>this.ankleToe.copy(l).applyQuaternion(this.ankleRotation.setFromAxisAngle(h,p*y).multiply(e.rotation)).y+o.y,g=Math.min(this.swingGround[t]+this.config.toeClearance,f(0)),x=1;if(f(1)<g){let y=0,b=1;for(let _=0;_<8;_++){let S=(y+b)/2;f(S)>=g?y=S:b=S}x=y}x<=0||At(r.foot,this.ankleQ.setFromAxisAngle(h,p*x).multiply(e.rotation))}reachWeight(t){let e=this.feet[t];if(e.phase!=="SWING")return 1;let n=e.swing.t,i=this.gait.pace,s=sx*(1-cc*i),r=lc+(1-lc)*cc*.6*i,o=Math.max(1-Y(n/s),Y((n-r)/(1-r)));return 1-this.gait.blend*(1-o)}};function wc(){return{start:new m,startRotation:new F,velocity:new m,previous:new m}}function Y(d){let t=Math.min(Math.max(d,0),1);return t*t*(3-2*t)}function ys(d,t,e,n){n>=0?d.roll(t,e,"heel",-n):d.roll(t,e,"toe",-n)}function sy(d){return .5-Math.sin(Math.asin(1-2*Math.min(Math.max(d,0),1))/3)}function Ac(d,t){return Math.atan2(d.z*t.x-d.x*t.z,d.x*t.x+d.z*t.z)}function mt(d,t,e){return Math.min(Math.max(d,t),e)}function Tc(d){return d-Math.floor(d)}var Rc=.19,Ic=.6,ry=4,oy=6,ay=1,ly=2,Nc=.6,cy=1,Bn=1.03,hy=3,uy=4,dy=15e3,py=8,bs=2,fy=3,Pc=.25,Lc=6,my=.2,gy=.7,mo=2,xy=1,Cc=15*Math.PI/180,yy=Math.cos(5*Math.PI/180),by=Math.cos(20*Math.PI/180),Dt=[[1,0],[0,1],[1,1],[1,-1]],Fc=.5,_y=1,Dc=.5,vy=.03,Sy=.15,My=Math.cos(Math.PI/6),wy=.6,Oc=.2,Ay=1,Ty=.3,Ey=.1,Uc=4,$t=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]],vs=class{raycasts=0;run=!1;arrival=new m(Number.NaN,0,0);detector;config;clearanceNeeded;colliders;height;blockers=null;hit=pt();origin=new m;cells=new Map;x0=0;z0=0;size=.15;berth=.5;narrowEnds=!1;constructor(t,e,n,i=()=>null,s=()=>0){this.detector=t,this.config=e,this.clearanceNeeded=n,this.colliders=i,this.height=s}plan(t,e,n,i=[],s=!1){this.run=s,this.arrival.x=Number.NaN,this.raycasts=0;let r=this.route(t,e,n,i),o=n[n.length-1],a=r&&o!==void 0&&Math.hypot(o.x-e.x,o.z-e.z)<this.size&&Math.abs(o.y-e.y)<this.narrowDrop(),l=this.sideRoute(t,e,n);return l&&(!a||_s(t,l.points)<_s(t,n))?(n.length=0,i.length=0,n.push(...l.points),i.push(...l.points.map(()=>!1)),this.arrival.copy(l.arrival),!0):r}sideRoute(t,e,n){let i=this.config();if(!(i.narrowWidth>0))return null;this.reset(t);let s=this.size,r=Math.round((e.x-this.x0)/s),o=Math.round((e.z-this.z0)/s),a=this.cell(r,o,e.y);if(!this.isNarrow(r,o))return null;let l=this.cell(0,0,t.y);if(this.isNarrow(0,0)&&Math.abs(l.height-a.height)<this.narrowDrop())return null;let c=new m(e.x,a.height,e.z);this.narrowMiddle(e.x,e.z,r,o,c);let[h,u]=Dt[a.across],p=Math.hypot(h,u),f=h/p,g=u/p,x=Math.sign((t.x-c.x)*f+(t.z-c.z)*g)||1,y=wy*i.stepLength,b=null;for(let M of[x,-x]){let T=c.x+f*M*y,A=c.z+g*M*y;this.reset(t);let I=this.cell(Math.round((T-this.x0)/s),Math.round((A-this.z0)/s),a.height),w=a.height-I.height;if(!(w>=this.narrowDrop()&&w<=i.maxStepUp))continue;let P=new m(T,I.height,A),D=[];if(!this.route(t,P,D,[]))continue;let L=D[D.length-1];Math.hypot(L.x-P.x,L.z-P.z)>s||Math.abs(L.y-P.y)>this.narrowDrop()||(D.push(c.clone()),(!b||_s(t,D)<_s(t,b))&&(b=D))}if(!b)return null;let _=-g,S=f,v=n.length>0?n[0]:t;return(c.x-v.x)*_+(c.z-v.z)*S<0&&(_=-_,S=-S),{points:b,arrival:new m(_,0,S)}}reset(t){let e=this.config();this.size=Rc*e.stepLength,this.berth=Ic*e.stepLength,this.x0=t.x,this.z0=t.z,this.cells.clear(),this.blockers=this.colliders(),this.blockers?.update()}route(t,e,n,i){n.length=0,i.length=0;let s=this.config();this.size=Rc*s.stepLength,this.berth=Ic*s.stepLength,this.x0=t.x,this.z0=t.z,this.cells.clear(),this.blockers=this.colliders(),this.blockers?.update();let r=this.clearanceNeeded(),o=this.size,a=this.cell(0,0,t.y),l=Math.round((e.x-this.x0)/o),c=Math.round((e.z-this.z0)/o);if(this.narrowEnds=!1,this.cell(l,c,e.y),this.narrowEnds=this.isNarrow(l,c),this.lineClear(t.x,t.z,a.height,e.x,e.z,r,!0)){let R=this.cellAt(l,c);return n.push(new m(e.x,R&&Number.isFinite(R.height)?R.height:e.y,e.z)),this.markNarrow(t,n,i),!0}let h=Math.ceil((1.5*Math.hypot(l,c)*o+py*s.stepLength)/o),u=ve(0,0);a.cost=0;let p=(R,U,E)=>Math.hypot(l-R,c-U)*o+ly*Math.max(e.y-E,0),f=(R,U,E,O,z,q,it)=>{if(Math.abs(O)>h+Math.abs(l)||Math.abs(z)>h+Math.abs(c))return Number.NaN;let H=this.cell(O,z,R.height),k=(lt,gt)=>it?this.canStep(gt,lt):this.canStep(lt,gt);if(!k(R,H)||!this.alongNarrow(U,E,O,z)||O!==U&&z!==E&&(!k(R,this.cell(O,E,R.height))||!k(R,this.cell(U,z,R.height))))return Number.NaN;let V=this.clearance(O,z),Q=Math.hypot(O,z)*o<=r+o;if(this.apart(O,z)<r&&!Q)return Number.NaN;let W=Math.hypot(O-l,z-c)*o<=r+o,B=(V<r&&!W||this.isEdge(O,z))&&!Q;if(B&&!this.onNarrow(O,z,r))return Number.NaN;if(this.isLedge(O,z)||B&&!this.isNarrow(O,z)&&this.cell(O,z,0).nearLedge)return q*o*(1+ay);let J=V>=this.berth?0:ry*(1-Math.max(V-r,0)/(this.berth-r)),et=(B||this.isNarrow(O,z))&&!(this.isNarrow(O,z)&&this.acrossNarrow(O,z,O-U,z-E));return q*o*(1+J+(et?oy:0))},g=new Ss;g.push(u,bs*Math.hypot(l,c)*o);let x=-1,y=Number.POSITIVE_INFINITY,b=Math.ceil(Nc/o);for(let R=-b;R<=b;R++)for(let U=-b;U<=b;U++){if(Math.hypot(R,U)*o>Nc)continue;let E=l+R,O=c+U,z=this.cell(E,O,e.y);if(!Number.isFinite(z.height)||this.isEdge(E,O)&&!this.isNarrow(E,O)&&!this.isLedge(E,O)||this.apart(E,O)<r)continue;let q=p(E,O,z.height);q<y&&(y=q,x=ve(E,O))}let _=new Ss;if(x>=0){let[R,U]=go(x);this.cells.get(x).back=0,_.push(x,bs*Math.hypot(R,U)*o)}let S=u,v=p(0,0,a.height),M=-1,T=0,A=0;for(;T<dy&&M<0&&(g.size>0||_.size>0);){let R=_.size>0&&(g.size===0||(A++&1)===1),U=(R?_:g).pop(),E=this.cells.get(U);if(R?E.closedBack:E.closed)continue;R?E.closedBack=!0:E.closed=!0,T++;let[O,z]=go(U);if(!R){let q=p(O,z,E.height);q<v&&(S=U,v=q)}if(R?E.closed||U===u:E.closedBack||U===x){M=U;break}for(let q=0;q<2*$t.length;q++){let[it,H,k]=$t[q%$t.length],V=O+it,Q=z+H,W;if(q<$t.length)W=f(E,O,z,V,Q,k,R);else{let J=this.gapLink(O,z,q-$t.length,r);if(J===0)continue;let et=E.jumps?.[q-$t.length]??!1,lt=Bn*Math.max(this.config().maxGapStep,this.config().maxGapJump);if(!this.run&&(E.widths?.[q-$t.length]??0)>lt||(V=O+J*it,Q=z+J*H,Math.abs(V)>h+Math.abs(l)||Math.abs(Q)>h+Math.abs(c)))continue;let gt=this.cell(V,Q,E.height);if(R?!this.canStep(gt,E):!this.canStep(E,gt))continue;W=J*k*o*(1+(et?hy:cy))}if(Number.isNaN(W))continue;let B=this.cells.get(ve(V,Q));if(R){if(B.closedBack||E.back+W>=B.back)continue;B.back=E.back+W,B.parentBack=U,_.push(ve(V,Q),B.back+bs*Math.hypot(V,Q)*o)}else{if(B.closed||E.cost+W>=B.cost)continue;B.cost=E.cost+W,B.parent=U,g.push(ve(V,Q),B.cost+bs*Math.hypot(l-V,c-Q)*o)}}}let I=M>=0,w=I?M:S;if(!I&&w===u)return!1;let P=[];for(let R=w;R!==u&&R>=0;R=this.cells.get(R).parent)P.push(R);if(P.reverse(),I)for(let R=this.cells.get(M).parentBack;R>=0;R=this.cells.get(R).parentBack)P.push(R);if(P.length===0)return!1;let D=P.map(R=>{let[U,E]=go(R);return{x:this.x0+U*o,z:this.z0+E*o,y:this.cells.get(R).height,room:this.clearance(U,E)}}),L=D[D.length-1];I&&x===ve(l,c)&&(L.x=e.x,L.z=e.z);let C={x:t.x,z:t.z,y:a.height,room:this.clearance(0,0)},N=0;for(;N<D.length;){let R=N,U=Math.min(C.room,D[N].room);for(let O=N+1;O<D.length&&(U=Math.min(U,D[O].room),!!this.lineClear(C.x,C.z,C.y,D[O].x,D[O].z,Math.min(U,this.berth),!1));O++)R=O;let E=D[R];n.push(new m(E.x,E.y,E.z)),C=E,N=R+1}return this.approachSlope(new m(t.x,a.height,t.z),n,r),this.round(t.x,t.z,a.height,r+my*s.stepLength,n),this.markNarrow(t,n,i),this.approachNarrow(t,n,i),this.departNarrow(t,n,i),this.centerNarrow(n,i),this.alongWall(n),this.approachLedge(t,n),!0}approachSlope(t,e,n){let i=this.size,s=this.config().stepLength,r=Math.cos(Cc);for(let o=0;o<e.length;o++){let a=o===0?t:e[o-1],l=e[o],c=Math.hypot(l.x-a.x,l.z-a.z);if(c<1e-6)continue;let h=(l.x-a.x)/c,u=(l.z-a.z)/c,p=Math.max(Math.ceil(c/(i/2)),1),f=!1,g=null,x=0;for(let D=0;D<=p&&!g;D++){x=D/p;let L=this.cell(Math.round((a.x+(l.x-a.x)*x-this.x0)/i),Math.round((a.z+(l.z-a.z)*x-this.z0)/i),a.y+(l.y-a.y)*x);if(!Number.isFinite(L.height))break;L.up>=yy?f=!0:L.up<r&&f&&(g=L)}if(!g)continue;let y=Math.hypot(g.nx,g.nz);if(y<1e-6)continue;let b=g.nx/y,_=g.nz/y,S=b*h+_*u;if(S<0&&(b=-b,_=-_),Math.abs(S)>by)continue;let v=a.x+(l.x-a.x)*x,M=a.z+(l.z-a.z)*x,T=this.cell(Math.round((v+b*s-this.x0)/i),Math.round((M+_*s-this.z0)/i),g.height);if(!(Math.abs(T.height-g.height)>=s*Math.tan(Cc)))continue;let A=xy*s,I=(v-a.x)*b+(M-a.z)*_,w=o>0&&I>0&&I<A*1.5,P=w?o>1?e[o-2]:t:a;for(let D of[A,A/2]){let L=v-b*D,C=M-_*D,N=this.cell(Math.round((L-this.x0)/i),Math.round((C-this.z0)/i),a.y);if(!Number.isFinite(N.height)||!this.lineClear(P.x,P.z,P.y,L,C,n,!0)||!this.lineClear(L,C,N.height,l.x,l.z,n,!0))continue;let R=new m(L,N.height,C);w?e[o-1]=R:(e.splice(o,0,R),o++);break}}}approachLedge(t,e){let n=this.config();if(!(n.ledgeWidth>0))return;let i=this.size,s=n.stepLength,r=(o,a,l)=>{let c=Math.round((o-this.x0)/i),h=Math.round((a-this.z0)/i);return this.cell(c,h,l),[c,h]};for(let o=0;o<e.length;o++){let a=o===0?t:e[o-1],l=e[o];if(!this.isLedge(...r(l.x,l.z,l.y))||this.isLedge(...r(a.x,a.z,a.y)))continue;let c=this.cell(...r(l.x,l.z,l.y),l.y),[h,u]=Dt[c.ledgeAcross],p=Math.hypot(h,u),f=-u/p,g=h/p;(a.x-l.x)*f+(a.z-l.z)*g<0&&(f=-f,g=-g);let x=-h/p*c.ledgeWall,y=-u/p*c.ledgeWall,b=(a.x-l.x)*f+(a.z-l.z)*g,_=-1;for(let L=0;L<=b;L+=i/2)if(this.origin.set(l.x+f*L+x*n.ledgeWidth,l.y+n.groundProbeHeight,l.z+g*L+y*n.ledgeWidth),this.raycasts++,this.detector.castDown(this.origin,n.groundProbeHeight+n.maxStepDown,this.hit)&&Math.abs(this.hit.point.y-l.y)<=n.maxStepDown){_=L;break}if(_<0)continue;let S=l.x+f*_,v=l.z+g*_,M=Ay*s,T=(a.x-S)*f+(a.z-v)*g;if(Math.abs((a.x-S)*g-(a.z-v)*f)<Ey*s&&T>=.5*M)continue;let I=T<=0?M:Math.min(M,Math.max(T,M/2)),w=o>0&&T>0&&T<M*1.5,P=w?o>1?e[o-2]:t:a,D=(Ty-Oc)*s;for(let L of[I,I/2]){let C=S+f*L+x*D,N=v+g*L+y*D,[R,U]=r(C,N,a.y),E=this.cell(R,U,a.y);if(Number.isFinite(E.height)&&!(!this.lineClear(P.x,P.z,P.y,C,N,0,!1)||!this.lineClear(C,N,E.height,l.x,l.z,0,!1))){w?e[o-1]=new m(C,E.height,N):(e.splice(o,0,new m(C,E.height,N)),o++);break}}}}alongWall(t){let e=this.config();if(!(e.ledgeWidth>0))return;let n=this.size,i=Math.min(Cn*e.stepLength,e.groundProbeHeight);for(let s of t){let r=Math.round((s.x-this.x0)/n),o=Math.round((s.z-this.z0)/n);if(this.cell(r,o,s.y),!this.isLedge(r,o))continue;let a=this.cell(r,o,0),[l,c]=Dt[a.ledgeAcross],h=Math.hypot(l,c)*a.ledgeWall,u=l/h,p=c/h,f=b=>(this.origin.set(s.x+u*b,a.height+e.groundProbeHeight,s.z+p*b),this.raycasts++,this.detector.castDown(this.origin,e.groundProbeHeight,this.hit)?this.hit.distance<0||this.hit.point.y>=a.height+i:!1),g=0,x=e.ledgeWidth+n;if(!f(x))continue;for(let b=0;b<Uc+1;b++){let _=(g+x)/2;f(_)?x=_:g=_}let y=(g+x)/2-Oc*e.stepLength;s.x+=u*y,s.z+=p*y}}departNarrow(t,e,n){let i=this.size,s=this.config().stepLength;for(let r=0;r<e.length;r++){if(!n[r]||r+1<e.length&&n[r+1])continue;let o=r===0?t:e[r-1],a=e[r];if(this.isNarrow(Math.round((a.x-this.x0)/i),Math.round((a.z-this.z0)/i)))continue;let l=Math.hypot(a.x-o.x,a.z-o.z),c=Math.max(Math.ceil(l/(i/2)),1),h=!1,u=0,p=0;for(let A=c;A>=0&&!h;A--)u=Math.round((o.x+(a.x-o.x)*A/c-this.x0)/i),p=Math.round((o.z+(a.z-o.z)*A/c-this.z0)/i),this.cell(u,p,a.y),h=this.isNarrow(u,p);if(!h)continue;let f=this.cell(u,p,a.y),[g,x]=Dt[f.across],y=new m;if(!this.narrowMiddle(this.x0+u*i,this.z0+p*i,u,p,y))continue;let b=-x,_=g,S=Math.hypot(b,_);b/=S,_/=S;let v=(a.x-y.x)*b+(a.z-y.z)*_;v<0&&(b=-b,_=-_);let M=Math.abs(v);if(!(Math.abs((y.x-o.x)*(a.z-o.z)-(y.z-o.z)*(a.x-o.x))/Math.max(l,1e-6)<vy||M<.001))for(let A of[Dc*s,Dc*s/2]){let I=Math.min(A,M),w=y.x+b*I,P=y.z+_*I,D=this.cell(Math.round((w-this.x0)/i),Math.round((P-this.z0)/i),a.y);if(!(!Number.isFinite(D.height)||Math.abs(D.height-f.height)>=this.narrowDrop())&&!(!this.lineClear(o.x,o.z,o.y,w,P,0,!1)||!this.lineClear(w,P,D.height,a.x,a.z,0,!1))){e.splice(r,0,new m(w,D.height,P)),n.splice(r,0,!0),n[r+1]=!1,r++;break}}}}centerNarrow(t,e){let n=this.size;for(let i=0;i<t.length;i++){if(!e[i]&&!e[i+1])continue;let s=t[i],r=Math.round((s.x-this.x0)/n),o=Math.round((s.z-this.z0)/n);this.cell(r,o,s.y),this.isNarrow(r,o)&&this.narrowMiddle(s.x,s.z,r,o,s)}}narrowMiddle(t,e,n,i,s){let r=this.cell(n,i,0),[o,a]=Dt[r.across],l=Math.hypot(o,a),c=o/l,h=a/l,u=this.narrowDrop(),p=this.config(),f=S=>(this.origin.set(t+c*S,r.height+p.groundProbeHeight,e+h*S),this.raycasts++,this.detector.castDown(this.origin,p.groundProbeHeight+u,this.hit)?this.hit.point.y<r.height-u:!0),g=p.narrowWidth+this.size,x=S=>{let v=0,M=S*g;if(!f(M))return Number.NaN;for(let T=0;T<Uc;T++){let A=(v+M)/2;f(A)?M=A:v=A}return(v+M)/2},y=x(1),b=x(-1);if(Number.isNaN(y)||Number.isNaN(b))return s.x=t,s.z=e,!1;let _=(y+b)/2;return s.x=t+c*_,s.z=e+h*_,!0}approachNarrow(t,e,n){let i=this.size,s=this.config().stepLength;for(let r=0;r<e.length;r++){if(!n[r]||r>0&&n[r-1])continue;let o=r===0?t:e[r-1],a=e[r],l=Math.hypot(a.x-o.x,a.z-o.z),c=Math.max(Math.ceil(l/(i/2)),1),h=-1,u=0,p=0;for(let z=0;z<=c&&h<0;z++)u=Math.round((o.x+(a.x-o.x)*z/c-this.x0)/i),p=Math.round((o.z+(a.z-o.z)*z/c-this.z0)/i),this.cell(u,p,a.y),this.isNarrow(u,p)&&(h=z/c);if(h<0||r===0&&h===0)continue;let[f,g]=Dt[this.cell(u,p,a.y).across],x=new m;if(!this.narrowMiddle(this.x0+u*i,this.z0+p*i,u,p,x))continue;let y=x.x,b=x.z,_=-g,S=f,v=Math.hypot(_,S);_/=v,S/=v;let M=r;for(;M+1<e.length&&n[M+1];)M++;let T=e[M];(T.x-y)*_+(T.z-b)*S<0&&(_=-_,S=-S);let A=_y*s,I=(y-o.x)*_+(b-o.z)*S,P=Math.abs((o.x-y)*S-(o.z-b)*_)<Sy*s,D=r>1?e[r-2]:t,L=Math.hypot(o.x-D.x,o.z-D.z),C=L>1e-6&&((o.x-D.x)*_+(o.z-D.z)*S)/L>My;if(P&&I>=(C?.5:.8)*A)continue;let N=P&&r>0,R=N?r>1?e[r-2]:t:o,U=Math.hypot(o.x-(y-_*A),o.z-(b-S*A))<A/2,E=N||I<=0||!U?A:Math.min(A,Math.max(I,A/2)),O=[E,E/2];for(let z of O){let q=y-_*z,it=b-S*z,H=this.cell(Math.round((q-this.x0)/i),Math.round((it-this.z0)/i),o.y);if(Number.isFinite(H.height)&&!(!this.lineClear(R.x,R.z,R.y,q,it,0,!1)||!this.lineClear(q,it,H.height,a.x,a.z,0,!1))){N?e[r-1]=new m(q,H.height,it):(e.splice(r,0,new m(q,H.height,it)),n.splice(r,0,!1),r++);break}}}}markNarrow(t,e,n){n.length=0;let i=this.size,s=this.config().narrowWidth>0,r=t.x,o=t.z;for(let a of e){let l=!1,c=Math.max(Math.ceil(Math.hypot(a.x-r,a.z-o)/(i/2)),1);for(let h=0;h<=c&&s&&!l;h++){let u=h/c,p=Math.round((r+(a.x-r)*u-this.x0)/i),f=Math.round((o+(a.z-o)*u-this.z0)/i);this.cell(p,f,a.y),l=this.isNarrow(p,f)&&!this.acrossNarrow(p,f,a.x-r,a.z-o)}n.push(l),r=a.x,o=a.z}}round(t,e,n,i,s){let r=this.size,o=[new m(t,n,e),...s];for(let a=0;a<fy;a++){let l=[o[0]];for(let c=1;c<o.length-1;c++){let h=o[c-1],u=o[c],p=o[c+1],f=u.clone().lerp(h,Math.min(Pc,Lc*r/Math.max(u.distanceTo(h),1e-6))),g=u.clone().lerp(p,Math.min(Pc,Lc*r/Math.max(u.distanceTo(p),1e-6)));if(!this.lineClear(f.x,f.z,u.y,g.x,g.z,i,!1)){l.push(u);continue}f.y=this.cell(Math.round((f.x-this.x0)/r),Math.round((f.z-this.z0)/r),u.y).height,g.y=this.cell(Math.round((g.x-this.x0)/r),Math.round((g.z-this.z0)/r),u.y).height,l.push(f,g)}l.push(o[o.length-1]),o.length=0,o.push(...l)}s.length=0;for(let a=1;a<o.length;a++)s.push(o[a])}cell(t,e,n){let i=ve(t,e),s=this.cells.get(i);if(s)return s;let r=this.config(),o=(Number.isFinite(n)?n:0)+r.groundProbeHeight;this.origin.set(this.x0+t*this.size,o,this.z0+e*this.size),this.raycasts++;let a=this.detector.castDown(this.origin,r.groundProbeHeight+r.groundProbeDepth,this.hit);return s={height:a?this.hit.point.y:Number.NEGATIVE_INFINITY,i:t,j:e,up:a?this.hit.normal.y:1,nx:a?this.hit.normal.x:0,nz:a?this.hit.normal.z:0,clearance:Number.NaN,apart:Number.NaN,cost:Number.POSITIVE_INFINITY,parent:-1,closed:!1,back:Number.POSITIVE_INFINITY,parentBack:-1,closedBack:!1},this.cells.set(i,s),s}isSteep(t){if(t.steep!==void 0)return t.steep;t.steep=!1;let e=this.config();if(!(e.maxSlope<90)||!Number.isFinite(t.height))return!1;let n=e.maxSlope*Math.PI/180;if(t.up>=Math.cos(n))return!1;let i=Math.tan(n),s=[];for(let[r,o]of Dt){s.length=0;for(let h=-mo;h<=mo;h++)s.push(h===0?t.height:this.cell(t.i+h*r,t.j+h*o,t.height).height);if(!s.every(Number.isFinite))continue;let a=0,l=0;for(let h=1;h<s.length;h++){let u=Math.abs(s[h]-s[h-1]);a+=u,l=Math.max(l,u)}if(l>=gy*a)continue;if(Math.abs(s[s.length-1]-s[0])/(2*mo*this.size*Math.hypot(r,o))>i){t.steep=!0;break}}return t.steep}cellAt(t,e){return this.cells.get(ve(t,e))}canStep(t,e){if(!Number.isFinite(e.height)||this.isSteep(e))return!1;let n=e.height-t.height,i=this.config();return n<=i.maxStepUp&&n>=-i.maxStepDown}gapLink(t,e,n,i){let s=this.config(),r=Bn*Math.max(s.maxGapStep,s.maxGapJump,s.maxGapJumpRun);if(!(r>0))return 0;let o=this.cell(t,e,0);o.gaps??=[],o.jumps??=[],o.widths??=[];let a=o.gaps[n];if(a!==void 0)return a;if(o.gaps[n]=0,!Number.isFinite(o.height)||this.isEdge(t,e))return 0;let l=this.clearance(t,e),c=$t[n][2]*this.size,h=Math.ceil((r/Bn+2*i)/c)+2;if(l>=i&&this.gapAcross(t,e,n,i,s.maxStepDown,r,h)>0)return o.gaps[n];let u=On*s.stepLength,p=Math.min(i,this.size);return l>=p&&u<s.maxStepDown&&s.maxGapStep>0&&this.gapAcross(t,e,n,p,u,r,h),o.gaps[n]}gapAcross(t,e,n,i,s,r,o){let a=this.config(),l=this.cell(t,e,0),[c,h]=$t[n],u=0,p=0,f=this.steepCos();for(let g=1;g<=o;g++){let x=this.cell(t+g*c,e+g*h,l.height);if(!(x.height>=l.height-s)||x.up<f&&x.height<=l.height+a.maxStepUp){if(p>0)return 0;u===0&&(u=g);continue}if(x.height>l.height+a.maxStepUp)return 0;if(u===0)continue;if(p||=g,g===p&&this.cornerCut(t,e,c,h,u,p,l.height))return 0;let y=t+g*c,b=e+g*h;if(this.isEdge(y,b)||this.clearance(y,b)<i||this.apart(y,b)<i)continue;let _=this.gapWidth(t,e,c,h,u,p,l.height,s),S=l.gaps??=[];return _<=r&&(S[n]=g,(l.jumps??=[])[n]=_>Bn*a.maxGapStep,(l.widths??=[])[n]=_),S[n]??0}return 0}gapWidth(t,e,n,i,s,r,o,a){let l=this.config(),c=this.size,h=this.x0+t*c,u=this.z0+e*c,p=Math.hypot(n,i)*c,f=n*c/p,g=i*c/p,x=this.steepCos(),y=_=>(this.origin.set(h+f*_,o+l.groundProbeHeight,u+g*_),this.raycasts++,this.detector.castDown(this.origin,l.groundProbeHeight+l.groundProbeDepth,this.hit)&&this.hit.point.y>=o-a&&this.hit.normal.y>=x),b=(_,S,v)=>{for(let M=0;M<uy;M++){let T=(_+S)/2;y(T)===v?_=T:S=T}return(_+S)/2};return b((r-1)*p,r*p,!1)-b((s-1)*p,s*p,!0)}cornerCut(t,e,n,i,s,r,o){if(n===0||i===0)return!1;let a=this.config().maxStepDown,l=(b,_)=>this.cell(b,_,o).height>=o-a,c=t+(s-1)*n,h=e+(s-1)*i,u=t+r*n,p=e+r*i,f=l(c+n,h),g=l(c,h+i),x=l(u-n,p),y=l(u,p-i);return f!==g&&x!==y&&f!==x}isEdge(t,e){let n=this.cell(t,e,0);if(n.edge!==void 0)return n.edge;let i=!Number.isFinite(n.height);for(let s=0;s<4&&!i;s++){let[r,o]=$t[s],a=this.cell(t+r,e+o,n.height);i=!this.canStep(n,a)||!this.canStep(a,n)}return n.edge=i,i}onNarrow(t,e,n){if(!(this.config().narrowWidth>0)&&!(this.config().ledgeWidth>0))return!1;if(this.isEdge(t,e))return this.isNarrow(t,e)||this.isLedge(t,e);let i=this.cell(t,e,0);if(i.nearNarrow!==void 0)return i.nearNarrow;let s=n+this.size,r=Math.ceil(s/this.size),o=!1;for(let a=-r;a<=r&&!o;a++)for(let l=-r;l<=r&&!o;l++){if(Math.hypot(a,l)*this.size>s)continue;let c=this.cell(t+a,e+l,i.height);!this.canStep(i,c)||!this.canStep(c,i)||!(Math.abs(c.height-i.height)<this.narrowDrop())||(this.isNarrow(t+a,e+l)?o=!0:this.isLedge(t+a,e+l)&&(o=i.nearLedge=!0))}return i.nearNarrow=o,o}acrossNarrow(t,e,n,i){let s=Math.hypot(n,i);if(s<1e-6)return!1;let[r,o]=Dt[this.cell(t,e,0).across];return Math.abs(n*r+i*o)/(s*Math.hypot(r,o))>Fc}narrowDrop(){return Fe*this.config().stepLength}alongNarrow(t,e,n,i){if(!this.narrowEnds||!(this.config().narrowWidth>0))return!0;let s=this.cell(t,e,0),r=this.cell(n,i,s.height);if(!(Math.abs(r.height-s.height)>=this.narrowDrop()))return!0;let o=n-t,a=i-e,l=Math.hypot(o,a);for(let[c,h,u]of[[t,e,s],[n,i,r]]){if(!this.isNarrow(c,h))continue;let[p,f]=Dt[u.across];if(Math.abs(o*p+a*f)/(l*Math.hypot(p,f))>Fc)return!1}return!0}isNarrow(t,e){let n=this.config().narrowWidth;if(!(n>0))return!1;let i=this.cell(t,e,0);if(i.narrow!==void 0)return i.narrow;let s=!1;if(Number.isFinite(i.height))for(let[r,o]of Dt){let a=Math.hypot(r,o)*this.size,l=Math.floor(n/a)+2,c=this.dropAt(t,e,i,r,o,l),h=c>0?this.dropAt(t,e,i,-r,-o,l):0;if(h>0&&(c+h-2)*a<n){s=!0,i.across=Dt.findIndex(([u,p])=>u===r&&p===o);break}}return i.narrow=s,s}isLedge(t,e){let i=this.config().ledgeWidth;if(!(i>0))return!1;let s=this.cell(t,e,0);if(s.ledge!==void 0)return s.ledge;let r=!1;if(Number.isFinite(s.height))for(let[o,a]of Dt){let l=Math.hypot(o,a)*this.size,c=Math.floor(i/l)+2;for(let h of[1,-1]){let u=this.boundAt(t,e,s,h*o,h*a,c);if(u.kind!=="drop")continue;let p=this.boundAt(t,e,s,-h*o,-h*a,c);if(p.kind==="wall"&&(u.k+p.k-2)*l<i){r=!0,s.ledgeAcross=Dt.findIndex(([f,g])=>f===o&&g===a),s.ledgeWall=-h;break}}if(r)break}return s.ledge=r,r}boundAt(t,e,n,i,s,r){let o=this.config(),a=Math.min(Cn*o.stepLength,o.groundProbeHeight);for(let l=1;l<=r;l++){let c=this.cell(t+l*i,e+l*s,n.height);if(!(c.height>=n.height-o.maxStepDown))return{k:l,kind:"drop"};if(c.height>=n.height+a)return{k:l,kind:"wall"};if(Math.abs(c.height-n.height)>=this.narrowDrop())return{k:l,kind:"none"}}return{k:0,kind:"none"}}dropAt(t,e,n,i,s,r){let o=this.narrowDrop(),a=n;for(let l=1;l<=r;l++){let c=this.cell(t+l*i,e+l*s,a.height);if(!(c.height>a.height-o))return l;if(c.height>=a.height+o)return 0;a=c}return 0}clearance(t,e){let n=this.cell(t,e,0);if(!Number.isNaN(n.clearance))return n.clearance;let i=this.apart(t,e),s=Math.ceil(this.berth/this.size),r=Number.POSITIVE_INFINITY;for(let o=-s;o<=s;o++)for(let a=-s;a<=s;a++){let l=Math.hypot(o,a)*this.size;l>this.berth||l>=r||(this.cell(t+o,e+a,n.height),this.isEdge(t+o,e+a)&&(r=l))}return n.clearance=Math.min(r,i),n.clearance}apart(t,e){let n=this.cell(t,e,0);return Number.isNaN(n.apart)&&(n.apart=this.blockers&&Number.isFinite(n.height)?this.blockers.distance(this.x0+t*this.size,this.z0+e*this.size,n.height+this.config().maxStepUp,n.height+this.height()):Number.POSITIVE_INFINITY),n.apart}lineClear(t,e,n,i,s,r,o){let a=this.size,l=Math.hypot(i-t,s-e),c=Math.max(Math.ceil(l/(a/2)),1),h=l/c,u=Math.round((t-this.x0)/a),p=Math.round((e-this.z0)/a),f=this.cell(u,p,n),g=this.isEdge(u,p)?-1:0,x=f,y=-1;for(let b=1;b<=c;b++){let _=b/c,S=Math.round((t+(i-t)*_-this.x0)/a),v=Math.round((e+(s-e)*_-this.z0)/a),M=this.cell(S,v,f.height),T=Math.min(_,1-_)*l;if(M!==f&&(!this.canStep(f,M)||!this.alongNarrow(u,p,S,v))||!(o&&T<=r+a)&&b>y&&this.clearance(S,v)<r){let I=Math.ceil((r+a)/h),w=g>=0?this.dipAcross(t,e,i,s,c,g,x,b-I,o):-1;if(w<0)return!1;b=w,y=w+I;let P=w/c;u=Math.round((t+(i-t)*P-this.x0)/a),p=Math.round((e+(s-e)*P-this.z0)/a),f=this.cell(u,p,x.height);continue}if(u=S,p=v,!(o&&_*l<=r+a)&&this.apart(S,v)<r)return!1;this.isEdge(S,v)||(g=b,x=M),f=M}return!0}steepCos(){let t=this.config().maxSlope;return t<90?Math.cos(t*Math.PI/180):Number.NEGATIVE_INFINITY}dipAcross(t,e,n,i,s,r,o,a,l){let c=this.config(),h=On*c.stepLength;if(!(c.maxGapStep>0)||!(h<c.maxStepDown))return-1;let u=this.size,p=Math.hypot(n-t,i-e)/s,f=Bn*c.maxGapStep,g=Math.min(s,r+Math.ceil((f+2*(this.clearanceNeeded()+u))/p)+1),x=Number.POSITIVE_INFINITY,y=o,b=[],_=[],S=this.steepCos();for(let v=r+1;v<=g;v++){let M=v/s,T=Math.round((t+(n-t)*M-this.x0)/u),A=Math.round((e+(i-e)*M-this.z0)/u),I=this.cell(T,A,y.height);if(!Number.isFinite(I.height)||I.height>o.height+c.maxStepUp)return-1;if(b.push(I.height),_.push(I.up>=S),y=I,x=Math.min(x,I.height),!(I.height>=o.height-c.maxStepDown&&!this.isSteep(I)&&I.up>=S)||!(x<Math.min(o.height,I.height)-h)||this.isEdge(T,A)&&!(l&&v===s))continue;let P=Math.min(o.height,I.height)-h,D=b.findIndex(R=>R<P),L=R=>_[R]&&b[R]>=P,C=D-1;for(;C>=0&&!L(C);)C--;let N=D+1;for(;N<b.length-1&&(b[N]<P||!L(N));)N++;return r+1+D<a||(N-C-1)*p>f?-1:v}return-1}};function _s(d,t){let e=0,n=d;for(let i of t)e+=Math.hypot(i.x-n.x,i.z-n.z),n=i;return e}function ve(d,t){return(d+32768)*65536+(t+32768)}function go(d){return[Math.floor(d/65536)-32768,d%65536-32768]}var Ss=class{keys=[];priorities=[];get size(){return this.keys.length}push(t,e){let n=this.keys,i=this.priorities,s=n.length;for(n.push(t),i.push(e);s>0;){let r=s-1>>1;if(i[r]<=i[s])break;[n[r],n[s]]=[n[s],n[r]],[i[r],i[s]]=[i[s],i[r]],s=r}}pop(){let t=this.keys,e=this.priorities,n=t[0],i=t.pop(),s=e.pop();if(t.length>0){t[0]=i,e[0]=s;let r=0;for(;;){let o=2*r+1,a=o+1,l=r;if(o<t.length&&e[o]<e[l]&&(l=o),a<t.length&&e[a]<e[l]&&(l=a),l===r)break;[t[l],t[r]]=[t[r],t[l]],[e[l],e[r]]=[e[r],e[l]],r=l}}return n}};var Ry=new m(0,1,0),Ue=new m,zn=new m,Xt=new m,xo=new m,Vn=class{items;footprints=[];used=0;constructor(t){this.items=[...t],this.update()}update(){this.used=0;for(let t of this.items)zc(t)||(t.updateWorldMatrix(!0,!0),t.traverse(e=>{if(!(e instanceof en))return;let n=e.geometry;n.boundingBox||n.computeBoundingBox();let i=n.boundingBox;!i||i.isEmpty()||this.addFootprint(i,e.matrixWorld)}))}distance(t,e,n,i,s){let r=Number.POSITIVE_INFINITY;for(let o of this.items){if(!zc(o))continue;let a=o.center.y;if(a>i||a+(o.height??Number.POSITIVE_INFINITY)<n)continue;let l=t-o.center.x,c=e-o.center.z,h=Math.hypot(l,c),u=h-o.radius;u<r&&(r=u,s&&s.set(h>1e-9?l/h:1,0,h>1e-9?c/h:0))}for(let o=0;o<this.used;o++){let a=this.footprints[o];if(a.bottom>i||a.top<n)continue;Xt.set(t,0,e).applyMatrix4(a.inverse);let l=Xt.x>=a.min.x&&Xt.x<=a.max.x&&Xt.z>=a.min.z&&Xt.z<=a.max.z,c;if(l){let h=[(Xt.x-a.min.x)*a.scaleX,(a.max.x-Xt.x)*a.scaleX,(Xt.z-a.min.z)*a.scaleZ,(a.max.z-Xt.z)*a.scaleZ],u=0;for(let p=1;p<4;p++)h[p]<h[u]&&(u=p);c=-h[u],c<r&&(r=c,s&&(zn.setFromMatrixColumn(a.matrix,u<2?0:2).setY(0).normalize(),s.copy(zn).multiplyScalar(u%2===0?-1:1)))}else{xo.set(Math.min(Math.max(Xt.x,a.min.x),a.max.x),0,Math.min(Math.max(Xt.z,a.min.z),a.max.z)).applyMatrix4(a.matrix);let h=t-xo.x,u=e-xo.z;c=Math.hypot(h,u),c<r&&(r=c,s&&s.set(c>1e-9?h/c:1,0,c>1e-9?u/c:0))}}return r}addFootprint(t,e){this.used===this.footprints.length&&this.footprints.push({matrix:new j,inverse:new j,min:new m,max:new m,scaleX:1,scaleZ:1,bottom:0,top:0});let n=this.footprints[this.used++];n.bottom=Number.POSITIVE_INFINITY,n.top=Number.NEGATIVE_INFINITY;for(let i=0;i<8;i++)Bc(t,i).applyMatrix4(e),n.bottom=Math.min(n.bottom,Ue.y),n.top=Math.max(n.top,Ue.y);if(zn.setFromMatrixColumn(e,1).normalize().dot(Ry)>.999)n.matrix.copy(e),n.min.copy(t.min),n.max.copy(t.max),n.scaleX=zn.setFromMatrixColumn(e,0).length(),n.scaleZ=zn.setFromMatrixColumn(e,2).length();else{n.matrix.identity(),n.min.set(Number.POSITIVE_INFINITY,0,Number.POSITIVE_INFINITY),n.max.set(Number.NEGATIVE_INFINITY,0,Number.NEGATIVE_INFINITY);for(let i=0;i<8;i++)Bc(t,i).applyMatrix4(e),n.min.set(Math.min(n.min.x,Ue.x),0,Math.min(n.min.z,Ue.z)),n.max.set(Math.max(n.max.x,Ue.x),0,Math.max(n.max.z,Ue.z));n.scaleX=1,n.scaleZ=1}n.inverse.copy(n.matrix).invert()}};function Bc(d,t){return Ue.set(t&1?d.max.x:d.min.x,t&2?d.max.y:d.min.y,t&4?d.max.z:d.min.z)}function zc(d){return d.radius!==void 0&&d.center!==void 0}var yo=["thumb","index","middle","ring","pinky"],Iy=new m(0,1,0);function Se(d,t,e=new m){e.set(0,0,0);let n=new m,i=new m;if(t==="toes")for(let s of[d.left,d.right])s.toe&&(s.toe.getWorldPosition(n),s.foot.getWorldPosition(i),e.add(n.sub(i)));else d.right.thigh.getWorldPosition(n),d.left.thigh.getWorldPosition(i),e.crossVectors(Iy,n.sub(i));return e.y=0,e.lengthSq()>1e-12?e.normalize():e}function kn(d){d.root.updateWorldMatrix(!0,!0);let t=new m,e=new m,n=new m,i=s=>(d[s].thigh.getWorldPosition(t),d[s].shin.getWorldPosition(e),d[s].foot.getWorldPosition(n),t.distanceTo(e)+e.distanceTo(n));return(i("left")+i("right"))/2}var Hn={tired:{walkSpeed:.8,runSpeed:2.2,acceleration:.8,deceleration:1.8,stepFrequency:1.7,minStepFrequency:1.2,stepLength:.55,stepHeight:.023,heelLiftAngle:15,heelStrikeAngle:6,walkLean:15,pelvisTilt:5,lateralShift:.35,armSwing:6,armAbduction:8,elbowBend:8,idleArmAbduction:5,idleElbowBend:6,elbowSwingBend:5,headStabilization:.5,turnSpeed:45,jumpSpeed:2.4},sneaky:{walkSpeed:.7,runSpeed:2.5,acceleration:1.2,deceleration:3,stepFrequency:1.5,minStepFrequency:1.1,stepLength:.5,stepHeight:.059,dutyFactor:.68,heelLiftAngle:30,heelStrikeAngle:3,walkLean:18,lateralShift:.15,armSwing:4,armAbduction:16,elbowBend:45,idleArmAbduction:12,idleElbowBend:40,elbowSwingBend:5,headStabilization:.95,crouchDepth:.4},athletic:{walkSpeed:1.3,runSpeed:6,jogSpeed:3.3,acceleration:3,deceleration:4,stepFrequency:2.1,stepLength:.85,stepHeight:.054,runStepFrequency:3.4,runStepLength:1.9,runStepHeight:.32,runLean:15,armSwing:18,jogArmSwing:30,runArmSwing:45,jumpSpeed:4,turnSpeed:120,turnAcceleration:360,crouchMaxSpeed:1.2},heavy:{walkSpeed:.9,runSpeed:2.4,acceleration:.9,deceleration:1.5,stepFrequency:1.6,minStepFrequency:1.2,stepLength:.6,stepWidth:.3,stepHeight:.032,heelStrikeAngle:8,lateralShift:.5,pelvisObliquity:7,pelvisRotation:8,armAbduction:22,idleArmAbduction:18,armSwing:11,jumpSpeed:2.4,turnSpeed:45}};var ut={legLength:[.1,5],asymmetry:.05,restKneeBend:20,legTilt:25,ankleHeight:[0,.3],toeHeight:.08,thighToShin:[.7,1.5],hipWidth:[.12,.4],footLength:[.1,.25],forwardMismatch:45},Vc=["left","right"],bo=180/Math.PI;function _o(d,t){let e=[];d.root.updateWorldMatrix(!0,!0);let n=p=>p.getWorldPosition(new m),i=n(d.root),s=kn(d),r=p=>p.toFixed(2);(s<ut.legLength[0]||s>ut.legLength[1])&&e.push(`Leg length of ${r(s)} m: the model must be in meters (if it was exported in centimeters, scale it \xD7 0.01 or apply the scale when exporting).`);let o=Vc.map(p=>{let f=n(d[p].thigh),g=n(d[p].shin),x=n(d[p].foot);return{side:p,hip:f,knee:g,ankle:x,thigh:f.distanceTo(g),shin:g.distanceTo(x)}}),[a,l]=o,c=Math.abs(a.thigh+a.shin-l.thigh-l.shin)/s;c>ut.asymmetry&&e.push(`The legs have different lengths (${r(c*100)} %): is a bone mapped wrong, or is one leg in a different pose?`);for(let p of o){let f=p.side,g=f==="left"?"Left":"Right",x=180-p.hip.clone().sub(p.knee).angleTo(p.ankle.clone().sub(p.knee))*bo;x>ut.restKneeBend&&e.push(`${g} knee bent ${r(x)}\xB0 in the rest pose: the leg length and the standing height are measured in that pose; export the model standing, with straight legs (T-pose or A-pose).`);let y=p.ankle.clone().sub(p.hip).angleTo(new m(0,-1,0))*bo;y>ut.legTilt&&e.push(`The ${f} leg is at ${r(y)}\xB0 from the vertical: the model must have the Y axis up and be standing in its rest pose.`);let b=(p.ankle.y-i.y)/s;(b<ut.ankleHeight[0]||b>ut.ankleHeight[1])&&e.push(`${g} ankle ${r(p.ankle.y-i.y)} m from the model's origin: the origin (the root) must be on the ground, at the level of the soles of the feet.`);let _=d[p.side].toe;_&&Math.abs(n(_).y-i.y)/s>ut.toeHeight&&b>=ut.ankleHeight[0]&&b<=ut.ankleHeight[1]&&e.push(`The toes of the ${f} foot are not at ground level (${r(n(_).y-i.y)} m): in the rest pose the feet must be flat.`)}let h=(a.thigh+l.thigh)/(a.shin+l.shin);(h<ut.thighToShin[0]||h>ut.thighToShin[1])&&e.push(`Thigh / shin = ${r(h)}: outside the tested range (${ut.thighToShin.join("\u2013")}); the gait may look odd.`);let u=a.hip.distanceTo(l.hip)/s;if((u<ut.hipWidth[0]||u>ut.hipWidth[1])&&e.push(`Hips of ${r(u)} \xD7 the leg length: outside the tested range (${ut.hipWidth.join("\u2013")}); adjust \`stepWidth\` if the feet end up too close together or too far apart.`),d.left.toe&&d.right.toe){let p=Vc.reduce((f,g)=>{let x=n(d[g].foot),y=n(d[g].toe);return f+Math.hypot(y.x-x.x,y.z-x.z)},0)/2/s;(p<ut.footLength[0]||p>ut.footLength[1])&&e.push(`Feet of ${r(p)} \xD7 the leg length (ankle \u2192 toes): outside the tested range (${ut.footLength.join("\u2013")}).`)}if(!d.left.toe||!d.right.toe)t||e.push("Without the toe bone (`toe`) there is no way to tell which way the model faces: pass `forward` (the direction it faces at rest) when creating the character.");else if(t){let f=Se(d,"toes").angleTo(new m(t.x,0,t.z).normalize())*bo;f>ut.forwardMismatch&&e.push(`\`forward\` is at ${r(f)}\xB0 from the direction of the feet: is it the direction the model faces at rest?`)}return e}var Ms=class extends Error{problems;constructor(t){super(`Invalid rig mapping:
- ${t.join(`
- `)}`),this.name="RigMappingError",this.problems=t}};function vo(d,t){let e=[],n=[],i=new Map;d.traverse(b=>{b instanceof ge&&(i.has(b.name)?n.push(`Duplicate bone name: "${b.name}"`):i.set(b.name,b))});let s=b=>i.get(b)??i.get(nt.sanitizeNodeName(b)),r=(b,_)=>{let S=s(_);return S||e.push(`Missing required bone ${b} ("${_}")`),S},o=(b,_)=>{if(_===void 0)return;let S=s(_);return S||n.push(`Optional bone ${b} ("${_}") not found`),S},a=[],l=0,c=(b,_,S)=>{if(_===void 0)return;let v=s(_);if(!v){a.push(`${b} ("${_}")`);return}if(l++,v.parent!==S){n.push(`${b}: "${v.name}" is not a direct child of "${S.name}", ignored`);return}return v},h=(b,_)=>{let S=r(`${b}.thigh`,_.thigh),v=r(`${b}.shin`,_.shin),M=r(`${b}.foot`,_.foot),T=o(`${b}.toe`,_.toe);if(!(!S||!v||!M))return v.parent!==S&&e.push(`${b}: "${v.name}" is not a direct child of "${S.name}"`),M.parent!==v&&e.push(`${b}: "${M.name}" is not a direct child of "${v.name}"`),T&&T.parent!==M&&n.push(`${b}: "${T.name}" is not a direct child of "${M.name}"`),{thigh:S,shin:v,foot:M,toe:T,thighTwist:c(`${b}.thighTwist`,_.thighTwist,S),shinTwist:c(`${b}.shinTwist`,_.shinTwist,v)}},u=(b,_)=>{if(!_)return;let S=o(`${b}.upperArm`,_.upperArm),v=o(`${b}.forearm`,_.forearm),M=o(`${b}.hand`,_.hand),T=o(`${b}.shoulder`,_.shoulder);if(!S||!v||!M){n.push(`${b}: incomplete arm, ignored`);return}return{shoulder:T,upperArm:S,forearm:v,hand:M,fingers:p(b,_.fingers),upperArmTwist:c(`${b}.upperArmTwist`,_.upperArmTwist,S),forearmTwist:c(`${b}.forearmTwist`,_.forearmTwist,v)}},p=(b,_)=>{if(!_)return;let S={};for(let v of yo){let M=_[v];if(!M||M.length===0)continue;let T=[];for(let A of M){let I=s(A);if(!I)break;T.push(I)}if(T.length===0){n.push(`${b}: base of finger ${v} ("${M[0]}") not found, ignored`);continue}if(T.some((A,I)=>I>0&&A.parent!==T[I-1])){n.push(`${b}: the phalanges of finger ${v} do not form a direct chain, ignored`);continue}S[v]=T}return Object.keys(S).length>0?S:void 0},f=r("hips",t.hips),g=h("left",t.left),x=h("right",t.right);if(e.length>0||!f||!g||!x)throw new Ms(e);for(let b of[g,x])Ny(b.thigh,f)||n.push(`"${b.thigh.name}" does not hang from the hips "${f.name}"`);let y={root:d,hips:f,left:g,right:x,spine:o("spine",t.spine),chest:o("chest",t.chest),neck:o("neck",t.neck),head:o("head",t.head),leftArm:u("leftArm",t.leftArm),rightArm:u("rightArm",t.rightArm)};if(a.length>0&&l>0)for(let b of a)n.push(`Twist bone ${b} not found`);if(g.toe&&x.toe){d.updateWorldMatrix(!0,!0);let b=Se(y,"toes"),_=Se(y,"lateral");b.dot(_)<0&&n.push("The feet point the opposite way from what is expected: are left/right swapped in the mapping?")}return{rig:y,warnings:n}}function Ny(d,t){for(let e=d.parent;e;e=e.parent)if(e===t)return!0;return!1}var So=["left","right"],Py=1,kc=3,ws=class{rig;warnings;config;effectiveConfig;bodyScale;speedScale;legLength;locomotion;navigation;pathPlanner;colliderList=null;route=[];routeNarrow=[];routeStart=new m;routeTarget=new m;routeRun=!1;stuckTime=0;replans=0;planOnLanding=!1;mutableConfig;scaledConfig;maxTimeStep;maxFrameTime;clock;geometric;velocityOut=new m;listeners={footstep:new Set,liftoff:new Set,land:new Set,arrive:new Set,touch:new Set};previousPhase={left:"PLANTED",right:"PLANTED"};previousJump="GROUNDED";constructor(t){this.mutableConfig=zr({...Hc(t.preset),...t.config}),this.config=this.mutableConfig,this.maxTimeStep=Mo("maxTimeStep",t.maxTimeStep,1/30),this.maxFrameTime=Mo("maxFrameTime",t.maxFrameTime,.25);let{rig:e,warnings:n}=vo(t.model,t.mapping);this.rig=e,this.warnings=[...n,..._o(e,t.forward)],this.legLength=kn(e);let i=t.bodyScale??"auto";if(i==="auto"){let l=this.legLength/Ur;this.bodyScale=Math.abs(l-1)<1e-6?1:l}else this.bodyScale=Mo("bodyScale",i,1);let s=t.speedScale??"auto";if(s!=="auto"&&s!=="off")throw new RangeError(`ProceduralHuman: "speedScale" must be 'auto' or 'off' (received: ${String(s)})`);this.geometric=s==="auto",this.speedScale=this.geometric?Math.sqrt(this.bodyScale):1,this.clock=this.geometric?this.speedScale/this.bodyScale:1,this.scaledConfig=Fi(this.mutableConfig,this.bodyScale,void 0,this.geometric),this.effectiveConfig=this.scaledConfig;let r=Array.isArray(t.ground)?new An(t.ground):t.ground,o=t.forward?.clone().setY(0).normalize()??Se(e,"toes");this.locomotion=new Un(e,o,r,this.scaledConfig,t.seed??1),this.navigation=new En(this.locomotion,Gc(this.scaledConfig));let a=this.locomotion.stairs;this.pathPlanner=new vs(r,()=>this.locomotion.config,()=>Math.max(a.toeFront+a.heelBack,this.locomotion.colliders?this.locomotion.bodyRadius:0),()=>this.locomotion.colliders,()=>this.locomotion.bodyHeight),t.touchables&&(this.touchables=t.touchables),t.colliders&&(this.colliders=t.colliders),this.reset()}get targetSpeed(){return this.locomotion.targetSpeed*this.clock}set targetSpeed(t){this.navigation.cancel(),this.locomotion.targetSpeed=t/this.clock}get targetHeading(){return this.locomotion.targetHeading}set targetHeading(t){this.navigation.cancel(),this.locomotion.targetHeading=t}get targetCrouch(){return this.locomotion.targetCrouch}set targetCrouch(t){this.locomotion.targetCrouch=Math.min(Math.max(t,0),1)}moveTo(t,e={}){let n=e.run??!1,i=this.locomotion.body.state,s=this.routeStart.copy(i.position);if(Number.isFinite(i.groundHeight)&&(s.y=i.groundHeight),this.startOnFeet(s,t),this.route.length=0,this.routeTarget.copy(t),this.routeRun=n,this.stuckTime=0,this.replans=e.avoid??!0?0:kc,this.planOnLanding=(e.avoid??!0)&&i.airborne,this.planOnLanding){this.navigation.setTarget(t,n);return}(e.avoid??!0)&&this.pathPlanner.plan(s,t,this.route,this.routeNarrow,n)&&(this.route.length>1||this.routeNarrow[0])?this.navigation.setTarget(this.route[this.route.length-1],n,this.route,this.routeNarrow,this.pathPlanner.arrival):this.navigation.setTarget(this.route.length===1?this.route[0]:t,n)}followPath(t,e={}){t.length!==0&&(this.planOnLanding=!1,this.navigation.setTarget(t[t.length-1],e.run??!1,t))}startOnFeet(t,e){let n=this.locomotion,i=Number.POSITIVE_INFINITY,s=null,r=Number.POSITIVE_INFINITY;for(let a of So){let l=n.feet[a];if(l.phase==="SWING")continue;i=Math.min(i,l.planted.y-n.planner.placement(a).ankleHeight);let c=Math.hypot(e.x-l.planted.x,e.z-l.planted.z);c<r&&(r=c,s=a)}if(s===null||!(i-t.y>n.config.maxStepDown))return;let o=n.feet[s].planted;t.set(o.x,o.y-n.planner.placement(s).ankleHeight,o.z)}replanIfStuck(t){let e=this.navigation,n=this.locomotion.body.state,i=e.active&&e.path.length>0&&this.locomotion.targetSpeed>.2&&n.speed<.05;if(this.stuckTime=i?this.stuckTime+t:0,this.stuckTime<Py||this.replans>=kc)return;let s=this.replans+1;this.moveTo(this.routeTarget,{run:this.routeRun}),this.replans=s}stop(){this.planOnLanding=!1,this.navigation.cancel(),this.locomotion.targetSpeed=0}get colliders(){return this.colliderList}set colliders(t){this.colliderList=t&&t.length>0?[...t]:null,this.locomotion.colliders=this.colliderList?new Vn(this.colliderList):null}get touchables(){return this.locomotion.surfaces}set touchables(t){this.locomotion.surfaces=Array.isArray(t)?new In(t):t}get autoTouch(){return this.locomotion.touch.auto}set autoTouch(t){this.locomotion.touch.auto=t}get touchSlide(){return this.locomotion.touch.slide}set touchSlide(t){this.locomotion.touch.slide=t}touch(t,e={}){return this.locomotion.touch.touch(t,this.locomotion.touchMotion(),this.locomotion.surfaces,e)}releaseTouch(t){this.locomotion.touch.release(t)}touchPhase(t){return this.locomotion.touch.phase(t)}jump(t){return this.locomotion.requestJump(t)}update(t){if(!(t>0))return;let e=Math.min(t,this.maxFrameTime)*this.clock,n=Math.ceil(e/this.maxTimeStep-1e-9),i=e/n;for(let s=0;s<n;s++){let r=this.navigation.active;this.planOnLanding&&!this.locomotion.body.state.airborne&&(this.planOnLanding=!1,this.navigation.active&&this.moveTo(this.routeTarget,{run:this.routeRun})),this.replanIfStuck(i),this.navigation.update(i),this.locomotion.travelLimit=this.navigation.active?this.navigation.remaining():Number.POSITIVE_INFINITY,this.locomotion.update(i),this.emitEvents(r)}}get position(){return this.locomotion.body.state.position}get speed(){return this.locomotion.speed*this.clock}get velocity(){return this.velocityOut.copy(this.locomotion.velocity).multiplyScalar(this.clock)}get heading(){return this.locomotion.body.state.heading}get airborne(){return this.locomotion.body.state.airborne}get jumpPhase(){return this.locomotion.jumping.phase}get crouch(){return this.locomotion.crouch}get balance(){return this.locomotion.balance}get ledge(){return this.locomotion.ledgeBlend}get gaitMode(){return this.locomotion.gait.mode}get runBlend(){return this.locomotion.gait.blend}get runPace(){return this.locomotion.gait.pace}get moveTarget(){return this.navigation.active?this.navigation.target:null}get movePath(){let t=this.navigation;return!t.active||t.path.length===0?null:t.path.slice(t.pathIndex).map(e=>e.clone())}footGround(t){return this.locomotion.planner.placement(t).state}footPhase(t){return this.locomotion.feet[t].phase}setConfig(t){Ci(t,this.mutableConfig);let e=Br.filter(n=>n in t&&t[n]!==this.mutableConfig[n]);e.length>0&&console.warn(`ProceduralHuman.setConfig: ${e.join(", ")} only takes effect when the character is created.`),Object.assign(this.mutableConfig,t),Fi(this.mutableConfig,this.bodyScale,this.scaledConfig,this.geometric),this.locomotion.planner.syncStepWidth(),Object.assign(this.navigation.config,Gc(this.scaledConfig))}applyPreset(t,e={}){this.setConfig({...Pe,...Hc(t==="default"?void 0:t),...e})}on(t,e){return this.listeners[t].add(e),()=>this.off(t,e)}off(t,e){this.listeners[t].delete(e)}reset(){this.navigation.cancel(),this.locomotion.targetSpeed=0,this.locomotion.reset();for(let t of So)this.previousPhase[t]=this.locomotion.feet[t].phase;this.previousJump=this.locomotion.jumping.phase}shiftOrigin(t){this.locomotion.shift(t),this.navigation.shift(t)}restPose(){this.navigation.cancel(),this.locomotion.restPose()}dispose(){this.restPose();for(let t of Object.values(this.listeners))t.clear()}emitEvents(t){for(let n of So){let i=this.locomotion.feet[n];this.previousPhase[n]==="SWING"&&i.phase!=="SWING"&&this.emit("footstep",{side:n,position:i.planted.clone(),speed:this.speed}),this.previousPhase[n]=i.phase}let e=this.locomotion.jumping;e.phase!==this.previousJump&&(e.phase==="AIRBORNE"&&this.emit("liftoff",{speed:this.speed}),e.phase==="LANDING"&&this.emit("land",{impactSpeed:e.impactSpeed*this.clock}),this.previousJump=e.phase),t&&!this.navigation.active&&this.emit("arrive",{position:this.position.clone()});for(let{side:n,point:i}of this.locomotion.touch.touched)this.emit("touch",{side:n,point:i.clone()})}emit(t,e){for(let n of this.listeners[t])n(e)}};function wo(d){return new ws(d)}function Hc(d){if(d===void 0)return{};if(!Object.hasOwn(Hn,d))throw new Le([`unknown preset "${String(d)}" (available: ${Object.keys(Hn).join(", ")})`]);return Hn[d]}function Mo(d,t,e){if(t===void 0)return e;if(!(Number.isFinite(t)&&t>0))throw new RangeError(`ProceduralHuman: "${d}" must be a number > 0 (received: ${t})`);return t}function Gc(d){let t={};for(let e of Object.keys(sn))d[e]!==void 0&&(t[e]=d[e]);return t}var Ly=["stepHeight","knees","hipSway","armSwing"],Wc=[{name:"tempo",label:{en:"Tempo",es:"Ritmo"},description:{en:"Faster or slower, with steps of the same size (speeds and steps per second).",es:"M\xE1s r\xE1pido o m\xE1s lento, con pasos del mismo tama\xF1o (velocidades y pasos por segundo)."},kind:"factor",min:.6,max:1.6,neutral:1,params:["walkSpeed","runSpeed","jogSpeed","runStartSpeed","runTransition","crouchMaxSpeed","stepFrequency","minStepFrequency","jogStepFrequency","runStepFrequency"]},{name:"stride",label:{en:"Stride",es:"Zancada"},description:{en:"Longer and slower steps (or shorter and quicker ones) at the same speed.",es:"Pasos m\xE1s largos y m\xE1s lentos (o m\xE1s cortos y r\xE1pidos) a la misma velocidad."},kind:"factor",min:.7,max:1.2,neutral:1,params:["stepLength","jogStepLength","runStepLength","stepFrequency","minStepFrequency","jogStepFrequency","runStepFrequency"]},{name:"stepHeight",label:{en:"Step height",es:"Altura del paso"},description:{en:"How high the feet lift and how much the foot rolls (heel and toes).",es:"Cu\xE1nto levanta los pies y cu\xE1nto articula el pie (tal\xF3n y punta)."},kind:"factor",min:.3,max:2,neutral:1,params:["stepHeight","jogStepHeight","runStepHeight","heelLiftAngle","runHeelLiftAngle","heelStrikeAngle","runHeelStrikeAngle"]},{name:"knees",label:{en:"Knee bend",es:"Flexi\xF3n de rodillas"},description:{en:"Springier gait (knees that cushion) or stiffer.",es:"Marcha m\xE1s el\xE1stica (rodillas que amortiguan) o m\xE1s r\xEDgida."},kind:"factor",min:0,max:2,neutral:1,params:["stanceKneeBend","loadingKneeBend","runCrouch"]},{name:"hipSway",label:{en:"Hip sway",es:"Balanceo de cadera"},description:{en:"How much the pelvis moves and the weight shifts from one foot to the other.",es:"Cu\xE1nto se mueven la pelvis y el peso de un pie al otro."},kind:"factor",min:0,max:2.5,neutral:1,params:["lateralShift","pelvisRotation","pelvisObliquity","pelvisTiltSwing","runBounce"]},{name:"armSwing",label:{en:"Arm swing",es:"Braceo"},description:{en:"Amplitude of the arm swing, walking and running.",es:"Amplitud del balanceo de los brazos, caminando y corriendo."},kind:"factor",min:0,max:2.5,neutral:1,params:["armSwing","jogArmSwing","runArmSwing","elbowSwingBend","runElbowSwingBend","shoulderSwing"]},{name:"armSpread",label:{en:"Arm spread",es:"Separaci\xF3n de brazos"},description:{en:"How far the arms hang away from the body, standing, walking and running (degrees added).",es:"Cu\xE1nto se separan los brazos del cuerpo, parado, caminando y corriendo (grados que se suman)."},kind:"degrees",min:-5,max:20,neutral:0,params:["idleArmAbduction","armAbduction","runArmAbduction"]},{name:"armForward",label:{en:"Arm position",es:"Posici\xF3n de brazos"},description:{en:"Arms further forward (positive) or back (negative), standing and as the centre of the swing (degrees added).",es:"Brazos m\xE1s adelante (positivo) o m\xE1s atr\xE1s (negativo), parado y como centro del balanceo (grados que se suman)."},kind:"degrees",min:-15,max:15,neutral:0,params:["idleArmForward","armForward"]},{name:"lean",label:{en:"Lean",es:"Inclinaci\xF3n"},description:{en:"Posture leaning forward (positive) or more upright (negative), in degrees.",es:"Postura hacia delante (positivo) o m\xE1s erguida (negativo), en grados."},kind:"degrees",min:-10,max:25,neutral:0,params:["walkLean","jogLean","runLean"]},{name:"looseness",label:{en:"Looseness",es:"Soltura"},description:{en:"Loose body, with inertia and lag (more), or stiff (less).",es:"Cuerpo suelto, con inercia y retraso (m\xE1s), o r\xEDgido (menos)."},kind:"factor",min:.5,max:2,neutral:1,params:["pelvisFrequency","trunkFrequency","armSwingFrequency","forearmFrequency","handFrequency","fingerFrequency","armInertia","trunkInertia","headInertia"]},{name:"agility",label:{en:"Agility",es:"Reactividad"},description:{en:"Starts, brakes and turns faster (more) or slower (less).",es:"Arranca, frena y gira m\xE1s r\xE1pido (m\xE1s) o m\xE1s despacio (menos)."},kind:"factor",min:.4,max:2.5,neutral:1,params:["acceleration","deceleration","turnSpeed","turnAcceleration","speedEasing"]},{name:"naturalness",label:{en:"Naturalness",es:"Naturalidad"},description:{en:"Variation from one step to the next (0 = all identical).",es:"Variaci\xF3n entre un paso y el siguiente (0 = todos iguales)."},kind:"factor",min:0,max:3,neutral:1,params:["variation"]}],qc=[...Wc,{name:"intensity",label:{en:"Intensity",es:"Intensidad"},description:{en:"Overall amplitude of the motion: scales step height, knees, sway and arm swing together.",es:"Amplitud general del movimiento: escala a la vez altura del paso, rodillas, balanceo y braceo."},kind:"factor",min:0,max:1.75,neutral:1,params:[...new Set(Wc.filter(d=>Ly.includes(d.name)).flatMap(d=>d.params))]}],Cy=Object.freeze(Object.fromEntries(qc.map(d=>[d.name,d.neutral])));var kE=new m,HE=new m,GE=new m,WE=new m,qE=new m,XE=new m,YE=new X;var JE={vertices:new Float64Array(0),order:new Uint32Array(0),bounds:new Float64Array(0),nodes:new Int32Array(0)};var Ot=1.8/32,Fy={castDown(d,t,e){return d.y>t?!1:(e.point.set(d.x,0,d.z),e.normal.set(0,1,0),e.distance=d.y,!0)}},Xc=["hips","chest","head","uaL","faL","uaR","faR","thL","shL","thR","shR","ftL","ftR"];function Dy(d,t=1){let e=new qt,n={},i={},s=(w,P,D,L,C=0)=>{let N=n[w]=new ge;N.name=w,i[w]=[D,L,C];let R=P?i[P]:[0,0,0];N.position.set((D-R[0])*Ot,(L-R[1])*Ot,(C-R[2])*Ot),(P?n[P]:e).add(N)};s("hips",null,0,12),s("spine","hips",0,14.5),s("chest","spine",0,18),s("neck","chest",0,23),s("head","neck",0,24);for(let[w,P]of[["L",1],["R",-1]])s("sh"+w+"o","chest",1.5*P,22),s("ua"+w,"sh"+w+"o",5.5*P,22),s("fa"+w,"ua"+w,9.5*P,22),s("ha"+w,"fa"+w,15*P,22),s("th"+w,"hips",2*P,12),s("sh"+w,"th"+w,2*P,6),s("ft"+w,"sh"+w,2*P,1.5),s("to"+w,"ft"+w,2*P,.3,1.7);e.updateMatrixWorld(!0);let r=Object.values(n),o=[],a=[],l=[];for(let w of["L","R"])for(let P of[-2,2])for(let D of[0,1.5])for(let L of[-2,2])o.push((i["ft"+w][0]+P)*Ot,D*Ot,L*Ot),a.push(r.indexOf(n[L>0&&D===0?"to"+w:"ft"+w]),0,0,0),l.push(1,0,0,0);let c=new Qe;c.setAttribute("position",new Re(o,3)),c.setAttribute("skinIndex",new Ze(a,4)),c.setAttribute("skinWeight",new Re(l,4));let h=new oe(c);e.add(h),h.bind(new Sn(r));let u=w=>({thigh:"th"+w,shin:"sh"+w,foot:"ft"+w,toe:"to"+w}),p=w=>({shoulder:"sh"+w+"o",upperArm:"ua"+w,forearm:"fa"+w,hand:"ha"+w}),f=wo({model:e,ground:Fy,forward:new m(0,0,1),seed:t,config:d,mapping:{hips:"hips",spine:"spine",chest:"chest",neck:"neck",head:"head",left:u("L"),right:u("R"),leftArm:p("L"),rightArm:p("R")}}),g=[0,0,0],x=new me,y=new m,b=new m,_=new F,S=new F,v=new F,M=new m,T={L:new F(0,0,Math.SQRT1_2,Math.SQRT1_2),R:new F(0,0,-Math.SQRT1_2,Math.SQRT1_2)},A=f.locomotion.body,I=f.locomotion.legs;for(let w of["left","right"])I[w].roll.heelLocal.z=-1.8*Ot;return{human:f,body:A,root:e,bones:n,leer(w,P=1/60){e.updateMatrixWorld(!0),e.getWorldQuaternion(S).invert(),Xc.forEach((E,O)=>{n[E].getWorldQuaternion(v).premultiply(S),O>2&&O<7&&v.multiply(T[E[2]]),w[O*4]=v.x,w[O*4+1]=v.y,w[O*4+2]=v.z,w[O*4+3]=v.w});let D=A.state,L=1-Math.min(1,Math.max(0,D.speed/.7)),C=.24+Math.abs(Math.sin(D.facingOffset))*.75+L*.5;for(let E=7;E<13;E++){v.set(w[E*4],w[E*4+1],w[E*4+2],w[E*4+3]),y.set(1,0,0).applyQuaternion(v);let O=Math.acos(Math.min(1,Math.max(-1,y.x)));if(O<=C)continue;let z=C+.16*(1-Math.exp(-(O-C)/.16));b.set(0,y.z,-y.y),!(b.lengthSq()<1e-9)&&(v.premultiply(_.setFromAxisAngle(b.normalize(),O-z)),w[E*4]=v.x,w[E*4+1]=v.y,w[E*4+2]=v.z,w[E*4+3]=v.w)}{let E=B=>y.set(0,-1,0).applyQuaternion(v.set(w[B*4],w[B*4+1],w[B*4+2],w[B*4+3])).z,O=f.runBlend,z=f.airborne?0:Math.min(1,f.speed/1.2)*Math.max(0,Math.cos(D.facingOffset)),q=(E(9)-E(7))*z,it=1-Math.exp(-P*(16+14*O));g[0]+=(q-g[0])*it;let H=f.locomotion.gait,k=(H.supportWeight("left")-H.supportWeight("right"))*z;g[1]+=(k-g[1])*(1-Math.exp(-P*(9+5*O))),g[2]+=(Math.abs(q)-g[2])*it;let V=-g[0]*(.07+.17*O),Q=-g[1]*(.02+.065*O),W=(g[2]-.6)*.07*O;_.setFromEuler(x.set(W,V,Q,"YXZ"));for(let B=1;B<7;B++)B!==2&&(v.set(w[B*4],w[B*4+1],w[B*4+2],w[B*4+3]).premultiply(_),w[B*4]=v.x,w[B*4+1]=v.y,w[B*4+2]=v.z,w[B*4+3]=v.w);v.set(w[0],w[1],w[2],w[3]).premultiply(_.setFromEuler(x.set(0,g[0]*.07*O,0))),w[0]=v.x,w[1]=v.y,w[2]=v.z,w[3]=v.w}n.hips.getWorldPosition(M).sub(f.position).applyQuaternion(S),w[52]=M.x,w[53]=M.y,w[54]=M.z;let N=1,R=E=>v.set(w[E*4],w[E*4+1],w[E*4+2],w[E*4+3]);for(let[E,O,z,q]of[[7,8,11,2],[9,10,12,-2]]){let it=w[53]+y.set(q*Ot,0,0).applyQuaternion(R(0)).y+y.set(0,-6*Ot,0).applyQuaternion(R(E)).y+y.set(0,-4.5*Ot,0).applyQuaternion(R(O)).y;R(z);for(let H of[-2,2])for(let k of[-2,2])N=Math.min(N,it+y.set(H*Ot,-1.5*Ot,k*Ot).applyQuaternion(v).y)}let U=N+Math.max(0,f.position.y)+.012;U<0&&(w[53]-=U)},poner(w,P=0){A.resetHeading=w,A.facingWanted=0,f.reset(),f.targetHeading=w,f.targetSpeed=P,P>0&&(A.state.speed=P*f.speedScale)}}}return Zc(Oy);})();
