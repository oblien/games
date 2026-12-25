#version 300 es

precision highp float;
precision highp int;

struct View {
    vec4 eye;
    vec4 projection;
    vec4 frame;
    vec4 impact;
    vec4 angle;
    vec4 light;
    vec4 ball;
    vec4 boots[16];
    vec4 option;
    vec4 spin;
};
layout(std140) uniform View_block_0Fragment { View _group_0_binding_0_fs; };

uniform highp sampler2D _group_0_binding_1_fs;

uniform highp sampler2D _group_1_binding_0_fs;

uniform highp sampler2D _group_1_binding_1_fs;

layout(location = 0) out vec4 _fs2p_location0;

vec4 readTap(vec2 uv) {
    vec4 _e4 = textureLod(_group_0_binding_1_fs, vec2(uv), 0.0);
    return _e4;
}

vec4 irisTap(vec3 rgb, float weight) {
    float brightness = dot(rgb, vec3(0.298, 0.601, 0.101));
    float hot = smoothstep(0.525, 0.984, brightness);
    return (vec4((rgb * (1.0 + ((hot * 0.115) * weight))), 1.0) * (1.0 + (((hot * hot) * weight) * 4.7)));
}

void main() {
    vec4 p = gl_FragCoord;
    vec4 sum = vec4(0.0);
    int j = 0;
    ivec2 pixel = ivec2(p.xy);
    float depth = texelFetch(_group_1_binding_0_fs, ivec2(min(uvec2(pixel), (uvec2(textureSize(_group_1_binding_0_fs, 0).xy) - uvec2(1u)))), 0).x;
    vec4 _e15 = _group_0_binding_0_fs.frame;
    vec2 uv_1 = (p.xy / _e15.yz);
    float _e21 = _group_0_binding_0_fs.option.x;
    float separation = (1.0 - ((_e21 * (1.0 - depth)) / 0.34));
    float far = smoothstep(0.1, 0.84, separation);
    float near = smoothstep(0.3, 3.6, -(separation));
    float lift = _group_0_binding_0_fs.option.y;
    float _e53 = _group_0_binding_0_fs.frame.z;
    vec4 _e57 = _group_0_binding_0_fs.frame;
    vec2 radius = (vec2(((((0.00052 + (0.00102 * lift)) + (0.0045 * far)) + (0.0009 * near)) * _e53)) / _e57.yz);
    vec4 _e68 = texelFetch(_group_1_binding_1_fs, ivec2(min(uvec2(pixel), (uvec2(textureSize(_group_1_binding_1_fs, 0).xy) - uvec2(1u)))), 0);
    vec3 base = _e68.xyz;
    vec4 _e70 = readTap(uv_1);
    vec4 _e73 = irisTap(_e70.xyz, 1.0);
    sum = _e73;
    for (; (j < 10); j += 1) {
        {
            int _e80 = j;
            float a = (float(_e80) * 2.399963);
            int _e87 = j;
            vec2 offset = (vec2(cos(a), sin(a)) * sqrt(((float(_e87) + 0.5) / 10.0)));
            vec4 _e95 = sum;
            vec4 _e98 = readTap((uv_1 + (offset * radius)));
            vec4 _e101 = irisTap(_e98.xyz, 1.0);
            sum = (_e95 + _e101);
        }
    }
    float blend = clamp((((0.06 + (0.32 * lift)) + (0.94 * far)) + (0.28 * near)), 0.0, 1.0);
    vec4 _e119 = sum;
    float _e122 = sum.w;
    _fs2p_location0 = vec4(mix(base, (_e119.xyz / vec3(_e122)), blend), 1.0);
    return;
}

