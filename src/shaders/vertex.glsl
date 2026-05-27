out vec3 vNormal;
out vec3 vFragPos;

uniform float uTime;
uniform float uStrength;

float rand(vec3 co) {
    return fract(sin(dot(co, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
}

void main() {
    // fragment position in world space
    vFragPos = (modelMatrix * vec4(position, 1.0)).xyz;

    // normal in world space
    vNormal = normalize(mat3(transpose(inverse(modelMatrix))) * normal);

    vec3 pos = position;

    // generate a unique random offset per vertex
    float rx = rand(pos + vec3(uTime * 0.1));
    float ry = rand(pos + vec3(uTime * 0.2));
    float rz = rand(pos + vec3(uTime * 0.3));

    // displace the vertex
    pos.x += (rx - 0.5) * uStrength;
    pos.y += (ry - 0.5) * uStrength;
    pos.z += (rz - 0.5) * uStrength;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}