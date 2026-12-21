---
title: SphereBridge · ICLR 2027
permalink: /en/papers/spherebridge.html
translation_url: /papers/spherebridge.html
lang: en
paper: spherebridge
description: Reconstructing a 3D scene from one panorama and rendering nearby views in real time with a multi-sphere image.
---

A 360° photo lets you turn your head and look around. Lean to one side, though, and nearby objects should shift more than the distant background. **Can we recover that parallax from a single panorama?**

SphereBridge predicts a scene-wide 3D Gaussian field in one forward pass. It then projects the Gaussians onto concentric spherical layers to form a multi-sphere image (MSI). For small head movements, the renderer composites colors along each viewing ray without sorting Gaussians every frame. We also transfer high-frequency details from the original photograph to the layer textures to preserve fine patterns and edges.

## Rendering comparison

{% include spherebridge-comparison.html %}

In the synthetic indoor scene in Table 2, direct Gaussian splatting ran at **1.77 FPS** and MSI rendering at **23.92 FPS** for **4096 × 4096** perspective views on a single NVIDIA A800.

## My contributions

I surveyed prior work, built and optimized the training data pipeline, and contributed to the model design and paper writing. Two technical problems shaped my work.

- **Panorama seams and sampling.** The left and right edges meet on the sphere, and pixels near the poles cover less surface area than those near the equator. I proposed improvements to panorama-aware padding, feature processing on the sphere, and equal-area sampling.
- **Consistency across layers.** When a surface texture appears at multiple depths, a small viewpoint change can produce ghosting. I investigated this effect and refined the conversion from Gaussians to MSI to improve consistency between layers.
