import './style.css'

import * as THREE from 'three';

import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls';

import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {MTLLoader} from 'three/addons/loaders/MTLLoader.js';

import vertexShader from './shaders/vertex.glsl';
import fragmentShader from './shaders/fragment.glsl';



const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 10000);

const renderer = new THREE.WebGLRenderer(
  {
    canvas: document.querySelector('#bg'),
    antialias: true
  }
);

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);

renderer.render(scene, camera);



let plane = null;


const objLoader = new OBJLoader();
const mtlLoader = new MTLLoader();
mtlLoader.load('src/assets/models/plane/plane.mtl', (mtl) => {
  mtl.preload();
  objLoader.setMaterials(mtl);
  objLoader.load('src/assets/models/plane/plane.obj', (root) => {
    plane = root;
    plane.scale.set(1,1,1);
    plane.rotation.x = 3 * Math.PI / 2;
    plane.name = "plane";
    scene.add(plane);
  });
});




const ambientLight = new THREE.AmbientLight(0xffffff, 5);
const pointLight = new THREE.PointLight(0xffffff, 10000);
pointLight.position.set(0,300,0);

scene.add(ambientLight, pointLight);



const tileGeometry = [];

const geometry = new THREE.PlaneGeometry(2500, 2500, 2500, 2500);
geometry.rotateX(Math.PI/2);
geometry.rotateZ(Math.PI);
geometry.translate(0,-40,0);


const material = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 5.0 },
    uStrength: { value: 25.5 }, // how much displacement
    uLightPos:      { value: pointLight.position },
    uLightColor:    { value: new THREE.Vector3(1, 1, 1) },
    uObjectColor:   { value: new THREE.Vector3(0.6, 0.7, 0.9) },
    uAmbient:       { value: ambientLight.intensity / 10.0 },
    uSpecStrength:  { value: 0.5 },
    uShininess:     { value: 32.0 },
    uViewPos:       { value: new THREE.Vector3() }, // camera position
    uIntensity:     { value: pointLight.intensity / 10.0 },
  },
  vertexShader,
  fragmentShader
});

scene.add(new THREE.Mesh(geometry, material));



document.body.onkeydown = keydown;
document.body.onkeyup = keyup;

const keys = new Map();


function keydown(event){
  keys.set(event.key, true);
}

function keyup(event){
  keys.set(event.key, false);
}


let counter = 0;
let planeVelocity = new THREE.Vector3(0, 0, 0);
const drag = 0.99;
const gravity = new THREE.Vector3(0, -0.000981, 0);


function animate(){
  requestAnimationFrame(animate);

  //GAME LOOP

  counter += 1;
  if(counter > 1000){counter = 0;}

  material.uniforms.uViewPos.value = camera.position;

  if(plane) {

    // move plane (these stay the same — local rotations are fine)
    if(keys.get("w")){plane.rotateY(-0.005);}
    if(keys.get("s")){plane.rotateY(0.005);}
    if(keys.get("a")){plane.rotateZ(0.01);}
    if(keys.get("d")){plane.rotateZ(-0.01);}
    if(keys.get("q")){plane.rotateX(0.01);}
    if(keys.get("e")){plane.rotateX(-0.01);}

    // Plane's world-space forward and up directions
    const direction = new THREE.Vector3(1, 0, 0);
    direction.applyQuaternion(plane.quaternion);

    const planeUp = new THREE.Vector3(0, 0, 1);
    planeUp.applyQuaternion(plane.quaternion);

    // Thrust
    if(keys.get(" ")){planeVelocity.addScaledVector(direction, -0.01);}
    if(keys.get("z") && planeVelocity.length() > 0){planeVelocity.addScaledVector(direction, 0.001);}

    // Lift — along plane's local up, proportional to forward speed
    const forwardSpeed = planeVelocity.dot(direction);
    const liftForce = Math.min(forwardSpeed, 0) * -0.005; // tune lift coefficient
    planeVelocity.addScaledVector(planeUp, liftForce);

    // Gravity (always world down)
    planeVelocity.add(gravity);

    // Drag
    planeVelocity.multiplyScalar(drag);

    // Move in world space
    plane.position.add(planeVelocity);

    //if(plane.position.y < 0){plane.position.y = 0;}


    // move the camera to follow behind the plane
    camera.position.z = plane.position.z + 15 * Math.cos(plane.rotation.z + Math.PI/2);
    camera.position.x = plane.position.x + 15 * Math.sin(plane.rotation.z + Math.PI/2);
    camera.position.y = plane.position.y + 5;
    camera.rotation.y = plane.rotation.z + Math.PI/2;

  }



  renderer.render(scene, camera);
}

animate();
