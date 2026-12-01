/* ===================== Grade 11 General Science — computed items (added to the banks that list them in gen) ===================== */
{const P_=(r,a)=>a[Math.floor(r()*a.length)];const R=(r,a,b)=>a+Math.floor(r()*(b-a+1));
 const N=(x,k=2)=>{const v=Math.round(x*10**k)/10**k;return(Object.is(v,-0)?0:v).toLocaleString('en-US',{maximumFractionDigits:k})};
 JSG.g11_rot=(r,L)=>{const t=L==='F'?R(r,0,1):R(r,0,3);
  if(t===0){const w=P_(r,[2,3,4,5,6,8,10]),rr=P_(r,[0.2,0.25,0.3,0.4,0.5,0.75]);return{q:`A wheel turns at ${w} rad/s. Find the linear speed of a point ${N(rr)} m from the axle (v = ωr).`,a:`v = ${w} × ${N(rr)} = ${N(w*rr)} m/s`}}
  if(t===1){const rpm=P_(r,[30,60,90,120,300,600]);return{q:`A ceiling fan turns at ${rpm} rpm. Convert this to rad/s.`,a:`${rpm} × 2π ÷ 60 = ${N(rpm*2*Math.PI/60)} rad/s`}}
  if(t===2){const v=P_(r,[6,9,12,15,18]),rr=P_(r,[0.3,0.35,0.4,0.5]);return{q:`A bicycle moves at ${v} m/s. Its wheels have radius ${N(rr)} m. Find the angular speed of the wheels.`,a:`ω = v ÷ r = ${N(v/rr)} rad/s`}}
  const F=P_(r,[20,30,40,50]),d=P_(r,[0.2,0.3,0.5,0.8]);return{q:`A ${F}-N force is applied ${N(d)} m from a door’s hinges, perpendicular to the door. Find the torque.`,a:`τ = F × r = ${N(F*d)} N·m`}};
 JSG.g11_ma=(r,L)=>{const t=L==='F'?R(r,0,1):R(r,0,3);
  if(t===0){const ef=P_(r,[50,80,100,120,150,200]),k=P_(r,[2,3,4,5]);return{q:`A lever lifts a ${ef*k}-N load with an effort of ${ef} N. Find its mechanical advantage.`,a:`MA = ${ef*k} ÷ ${ef} = ${k}`}}
  if(t===1){const h=P_(r,[0.5,1,1.2,1.5,2]),k=P_(r,[3,4,5,6]);return{q:`A ramp is ${N(h*k)} m long and ${N(h)} m high. Find its ideal mechanical advantage.`,a:`IMA = ${N(h*k)} ÷ ${N(h)} = ${k}`}}
  if(t===2){const wi=P_(r,[400,500,600,800,1000]),e=P_(r,[60,70,75,80,85,90]);return{q:`A pulley system needs ${wi} J of input work and does ${wi*e/100} J of useful work. Find its efficiency.`,a:`${N(wi*e/100)} ÷ ${wi} × 100% = ${e}%`}}
  const ima=P_(r,[3,4,5]),load=P_(r,[300,400,600]),eff=P_(r,[60,75,80]);const effort=load/(ima*eff/100);return{q:`A pulley system has IMA ${ima} and is ${eff}% efficient. What effort lifts a ${load}-N load?`,a:`AMA = ${ima} × ${eff/100} = ${N(ima*eff/100)}; effort = ${load} ÷ ${N(ima*eff/100)} = ${N(effort)} N`}};
 JSG.g11_hyd=(r,L)=>{const t=L==='F'?0:R(r,0,2);
  if(t===0){const F=P_(r,[100,200,500,1000]),A=P_(r,[0.01,0.02,0.05,0.1]);return{q:`A force of ${N(F,0)} N acts on a piston of area ${N(A)} m². Find the pressure.`,a:`P = F ÷ A = ${N(F/A)} Pa`}}
  if(t===1){const a1=P_(r,[0.01,0.02,0.005]),k=P_(r,[10,20,25,40,50]),F2=P_(r,[8000,10000,15000,20000]);return{q:`A hydraulic lift has a small piston of ${N(a1,3)} m² and a large piston of ${N(a1*k,3)} m². What force on the small piston lifts ${N(F2,0)} N?`,a:`F₁ = F₂ × A₁/A₂ = ${N(F2,0)} ÷ ${k} = ${N(F2/k)} N`}}
  const d1=P_(r,[1,2,3]),d2=P_(r,[10,15,20,30]),F1=P_(r,[20,40,50]);return{q:`A hydraulic press has piston diameters of ${d1} cm and ${d2} cm. A ${F1}-N force is applied to the small piston. Find the output force.`,a:`area ratio = (${d2}/${d1})² = ${N((d2/d1)**2)}; F₂ = ${N(F1*(d2/d1)**2)} N`}};
 JSG.g11_buoy=(r,L)=>{const t=L==='F'?R(r,0,1):R(r,0,3);
  if(t===0){const m=P_(r,[20,30,45,60,90,120]),v=P_(r,[25,40,50,75,100,150]);return{q:`An object has a mass of ${m} g and a volume of ${v} cm³. Find its density. Will it float in fresh water (1 g/cm³)?`,a:`${N(m/v)} g/cm³; ${m/v<1?'floats':m/v>1?'sinks':'neither floats nor sinks (neutral)'}`}}
  if(t===1){const V=P_(r,[0.001,0.002,0.005,0.01,0.05]);return{q:`An object displaces ${N(V,3)} m³ of fresh water (1,000 kg/m³). Find the buoyant force (g = 9.8 m/s²).`,a:`F = ρVg = 1,000 × ${N(V,3)} × 9.8 = ${N(1000*V*9.8)} N`}}
  if(t===2){const m=P_(r,[200,500,800,1200]);return{q:`A boat with cargo has a mass of ${m} kg. What volume of seawater (1,025 kg/m³) must it displace to float?`,a:`V = m ÷ ρ = ${m} ÷ 1,025 = ${N(m/1025,3)} m³`}}
  const W=P_(r,[10,15,20,25]),Wa=W-P_(r,[2,4,5,6]);return{q:`A stone weighs ${W} N in air and ${Wa} N in water. Find the buoyant force and the stone’s volume (water 1,000 kg/m³, g = 9.8 m/s²).`,a:`F_b = ${W-Wa} N; V = ${W-Wa} ÷ (1,000 × 9.8) = ${N((W-Wa)/9800,5)} m³`}};
 JSG.g11_energy=(r,L)=>{const t=L==='F'?R(r,0,1):R(r,0,3);const rate=P_(r,[11,12,13,14]);
  if(t===0){const w=P_(r,[9,18,40,60,75,100]),h=P_(r,[4,5,6,8,10,12]);return{q:`A ${w}-W appliance runs ${h} hours a day. How many kWh does it use in 30 days?`,a:`${w} × ${h} × 30 ÷ 1,000 = ${N(w*h*30/1000)} kWh`}}
  if(t===1){const w=P_(r,[700,1000,1200,1500,2000]),h=P_(r,[0.5,1,2,3,8]);return{q:`A ${w}-W appliance is used ${N(h)} h a day for 30 days. At ₱${rate}/kWh, find the monthly cost.`,a:`${N(w*h*30/1000)} kWh × ₱${rate} = ₱${N(w*h*30/1000*rate)}`}}
  if(t===2){const a=P_(r,[40,60,75,100]),b=P_(r,[7,9,12,15]),n=P_(r,[5,8,10,20]),h=P_(r,[5,6,8]);const kwh=(a-b)*n*h*30/1000;return{q:`A school replaces ${n} bulbs of ${a} W with ${b}-W LEDs used ${h} h a day. How much energy and money are saved in 30 days at ₱${rate}/kWh?`,a:`${N(kwh)} kWh; ₱${N(kwh*rate)}`}}
  const w=P_(r,[3,5,8,10]),hrs=24*30;return{q:`A TV on standby uses ${w} W all day. What does this ‘phantom load’ cost in a month at ₱${rate}/kWh?`,a:`${w} × 720 h ÷ 1,000 = ${N(w*hrs/1000)} kWh; ₱${N(w*hrs/1000*rate)}`}};
 JSG.g11_wave=(r,L)=>{const t=L==='F'?R(r,0,1):R(r,0,3);
  if(t===0){const f=P_(r,[170,256,340,440,512,680]),lam=P_(r,[0.5,1,1.5,2]);return{q:`A sound wave has frequency ${f} Hz and wavelength ${N(lam)} m. Find its speed.`,a:`v = fλ = ${N(f*lam)} m/s`}}
  if(t===1){const tt=P_(r,[1,1.5,2,3,4]);return{q:`An echo returns ${N(tt)} s after a shout. How far is the reflecting wall? (speed of sound 340 m/s)`,a:`d = 340 × ${N(tt)} ÷ 2 = ${N(340*tt/2)} m`}}
  if(t===2){const f=P_(r,[88.3,95.5,99.5,101.1,105.9]);return{q:`An FM station broadcasts at ${f} MHz. Find the wavelength (c = 3 × 10⁸ m/s).`,a:`λ = c ÷ f = ${N(3e8/(f*1e6))} m`}}
  const d=P_(r,[150,375,750,1500]);return{q:`A ship’s sonar pulse returns after ${N(2*d/1500,2)} s. The speed of sound in seawater is 1,500 m/s. How deep is the sea floor?`,a:`d = 1,500 × ${N(2*d/1500,2)} ÷ 2 = ${N(d)} m`}};
 JSG.g11_conc=(r,L)=>{const t=L==='F'?R(r,0,1):R(r,0,3);
  if(t===0){const s=P_(r,[5,10,20,25]),m=P_(r,[100,200,250,500]);return{q:`${s} g of salt is dissolved in water to make ${m} g of solution. Find the percent by mass.`,a:`${s} ÷ ${m} × 100% = ${N(s/m*100)}%`}}
  if(t===1){const c=P_(r,[2,5,10,20]),v=P_(r,[250,500,1000,2000]);return{q:`How many grams of salt are needed to make ${v} mL of a ${c} g/L salt solution?`,a:`${c} × ${v} ÷ 1,000 = ${N(c*v/1000)} g`}}
  if(t===2){const c1=P_(r,[70,90]),v2=P_(r,[200,500,1000]),c2=P_(r,[5,10,20,50]);return{q:`How many mL of ${c1}% alcohol are needed to make ${v2} mL of ${c2}% solution? (C₁V₁ = C₂V₂)`,a:`V₁ = ${c2} × ${v2} ÷ ${c1} = ${N(c2*v2/c1)} mL`}}
  const v=P_(r,[500,1000,1500]),pct=P_(r,[0.5,0.9,1,2]);return{q:`A nurse prepares ${v} mL of ${N(pct,1)}% (mass/volume) saline. How many grams of salt are needed?`,a:`${N(pct,1)} g per 100 mL × ${v/100} = ${N(pct*v/100)} g`}};
}
