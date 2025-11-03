export const xor = `{
  "name": "Logical XOR",
  "description": "A classic non-linearly separable problem.",
  "domain": [-0.5, 1.5],
  "data": [
    { "input": [0, 0], "output": [0] },
    { "input": [0, 1], "output": [1] },
    { "input": [1, 0], "output": [1] },
    { "input": [1, 1], "output": [0] }
  ]
}`;

export const sine = `{
  "name": "Sine Wave",
  "description": "A 1D sine wave function, a classic regression problem.",
  "data": [
    {"input":[0],"output":[50]},
    {"input":[5],"output":[78.8]},
    {"input":[10],"output":[98.5]},
    {"input":[15],"output":[98.5]},
    {"input":[20],"output":[78.8]},
    {"input":[25],"output":[50]},
    {"input":[30],"output":[21.2]},
    {"input":[35],"output":[1.5]},
    {"input":[40],"output":[1.5]},
    {"input":[45],"output":[21.2]},
    {"input":[50],"output":[50]},
    {"input":[55],"output":[78.8]},
    {"input":[60],"output":[98.5]},
    {"input":[65],"output":[98.5]},
    {"input":[70],"output":[78.8]},
    {"input":[75],"output":[50]},
    {"input":[80],"output":[21.2]},
    {"input":[85],"output":[1.5]},
    {"input":[90],"output":[1.5]},
    {"input":[95],"output":[21.2]},
    {"input":[100],"output":[50]}
  ]
}`;

export const blobs = `{
  "name": "Blobs",
  "description": "A simple dataset with three distinct clusters (classes).",
  "data": [
    {"input":[20,25],"output":[0]},
    {"input":[22,28],"output":[0]},
    {"input":[18,22],"output":[0]},
    {"input":[70,75],"output":[1]},
    {"input":[72,78],"output":[1]},
    {"input":[68,72],"output":[1]},
    {"input":[25,80],"output":[2]},
    {"input":[27,83],"output":[2]},
    {"input":[23,77],"output":[2]}
  ]
}`;

export const swissRoll = `{
  "name": "Swiss Roll",
  "description": "A 2D manifold embedded in 3D space, ideal for testing 3D visualization and learning.",
  "data": [
    {"input":[-9.8,11.5,-6.3],"output":[0]},
    {"input":[-10.6,12.4,-1.6],"output":[0]},
    {"input":[-10.2,13.2,3.3],"output":[0]},
    {"input":[-8.5,13.8,7.6],"output":[0]},
    {"input":[-5.7,14.3,10.9],"output":[1]},
    {"input":[-2.2,14.5,12.9],"output":[1]},
    {"input":[1.7,14.5,13.5],"output":[1]},
    {"input":[5.6,14.2,12.5],"output":[1]},
    {"input":[8.9,13.6,10.0],"output":[2]},
    {"input":[11.3,12.8,6.3],"output":[2]},
    {"input":[12.5,11.8,1.9],"output":[2]},
    {"input":[12.5,10.6,-2.8],"output":[2]},
    {"input":[11.2,9.4,-7.1],"output":[3]},
    {"input":[8.8,8.2,-10.5],"output":[3]},
    {"input":[5.6,7.2,-12.8],"output":[3]},
    {"input":[1.8,6.3,-14.0],"output":[3]},
    {"input":[-2.2,5.7,-14.1],"output":[4]},
    {"input":[-5.9,5.3,-12.9],"output":[4]},
    {"input":[-9.1,5.1,-10.5],"output":[4]},
    {"input":[-11.4,5.3,-7.1],"output":[4]}
  ]
}`;

export const blobs3d = `{
  "name": "3D Blobs",
  "description": "A 3D classification problem with two clusters separated along the Z-axis.",
  "data": [
    { "input": [20, 25, 10], "output": [0] },
    { "input": [22, 28, 12], "output": [0] },
    { "input": [18, 22, 8], "output": [0] },
    { "input": [21, 26, 90], "output": [1] },
    { "input": [23, 29, 92], "output": [1] },
    { "input": [19, 23, 88], "output": [1] }
  ]
}`;
