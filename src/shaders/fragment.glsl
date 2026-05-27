in vec3 vNormal;
in vec3 vFragPos;

uniform vec3 uLightPos;
uniform vec3 uLightColor;
uniform vec3 uObjectColor;
uniform vec3 uViewPos;
uniform float uAmbient;
uniform float uSpecStrength;
uniform float uShininess;
uniform float uIntensity;


void main() {
    // --- Ambient ---
    vec3 ambient = uAmbient * uLightColor;

    // --- Diffuse ---
    vec3 norm = normalize(vNormal);
    vec3 lightDir = normalize(uLightPos - vFragPos);
    float diff = max(dot(norm, lightDir), 0.0);
    vec3 diffuse = diff * uLightColor;

    // --- Specular (Blinn-Phong) ---
    vec3 viewDir = normalize(uViewPos - vFragPos);
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(norm, halfDir), 0.0), uShininess);
    vec3 specular = uSpecStrength * spec * uLightColor;

    // --- Attenuation (light fades with distance) ---
    float dist = length(uLightPos - vFragPos);
    float attenuation = 1.0 / (1.0 + 0.09 * dist + 0.032 * dist * dist);

    vec3 result = (ambient + (diffuse + specular) * attenuation * uIntensity) * uObjectColor;
    gl_FragColor = vec4(result, 1.0);
}