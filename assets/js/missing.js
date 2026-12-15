(() => {
  // 404 farthest-point samples from Stanford's bun_zipper.ply, packed as XYZ.
  // Stanford University Computer Graphics Laboratory, non-commercial use with credit.
  // https://graphics.stanford.edu/data/3Dscanrep/
  const data = atob(
    'f/xiPAjK+zyREazKblhJl43BJ8BCqgjKElSGqgZiwH5qSQZuUqCKTV7LyVHKDpqEiELcdAyi0giWyT5g1ISnT96AkqCGPHJkPCyaMvAiG3W2dh5VPsaxcQ7acIRnTT5rRJS/IMl2olpMfc504mSE4Cq2VzDEogaQJka6CcCgemvLcJSqKAaMpGbYny1Osp6k4iV4rjLW4lKqmH5gew16JYzXBJarM5Z0RgWkHuVBHHd4vHvEKlFot5mAMthbQLyA8Bqaig6+whJ4X32+xhK40mBmZCVybEzGXga8DHSWXgWKKsqXYAVUgjtGLDh+YcKC1IOEcpeCEleokKCnaOZqNdAqjOBa3kd4UoxqXGledyrKMrDEaTxauiBbigZcID2cRCJ6S6moH8S2OnbEConHkiLY1Wq6L7lggGxayTLIpA2uQBy2KGDGiJFwtmdcIa14lw52QEXE8jysskRRQ1Zg4G6eil3eeobAskzaTMqSQwWKk3TJpJRwsJC6iA2RiFhEugijNtpCxpSU5kqR3BOsOjWxFLyJYgxszCZrVpOsDK+yMAi0uB7IXNFvumXP2UK6XU9imhdYNQ93TxbIJKTVf52WmERJ9SiGugiLCqib2BCAdVLaOhWYBoyUHNZUKGhqZGLK1HRyp6KQZpuWnE7fHo54ZB3CwFJaZOeANshudA69rQZ4dAVexJSqig2oLoFwhwnUiiRNQaZ68iasS7WVYhpcDoSnNsZQXph4fOJqlGxUGGF2NkBs6jqCp37ErINkKuIvHkl4CJ2+VUfHJIDGYAioSga6oJuypx7UmDXeUHhiajfAEoSGatR9FJnTNYvKdAyOgpazSh6geDzSdPVyMMiETIK+hIFkTMp4GWC411W9tge6YjhsEGyExox6ivJUDGCVzIC4IsliOlrKDmyoIrnI2DRxcERJ+yqbQLK1UBdxUnDGgBvSGsik5FyYUixwvDNX6BaIG0KK1E1pMrRywELQMBeHUw5gmhLOMMK+dTFOpHBfzyW8KjKQLMqqQIls3naOvBJmKuJObGJYQjR4Np3G3ll0bCpePyCMPsmebnRdYgnOEk6YKdZshC7WzAyoJtJGpJ5+WdKItpBx4RCacNZpVp2cdpFySmZgI8BUmQufHEaqKzanSyu4gpqAagyARrqml6KYM8o6rBdaUrqFYIBkgA1oy2LIWAZ5cHnEZoq2r3LO4kCqE7q+4GSsxW5kioLGemRLbRBTslhSR5Z01oSWt56TOOAgOBfDmw68QdCEi2zWMgaapkDcFKqD80WeIO8xCIq2bRzQWuJy41KD2HewOBKqODCHhxVYdgfMNFxkGseULVDFZgWXKnHCRiyoSKK2ig2AJJ11fOxdlotplJp2mgZoiNZryQmHGIfOrihTI7xuYoxuvCzQwIq4cl7SZ0xTkDZKzxx4DsCufUtEkpi2PIa9FYDAqwegQGnJyHHEoqKiBpuTug7GSjq+y0LFQAR7HFC4Ypili3ZcgZyktnZiIMeGsV7YpTxOSa6Exy5g3Gh4NEC96BywDrWUU1tfWlXIYpuGcQ1uMZbTLuY+QkhkHrx8zIF0p2ZSVCLAfWXY2nZ/bAyvSwjKbia9JdxgOMhgwgeWlWBK1DK+',
  );
  const canvas = document.querySelector('.sparse canvas');
  const slider = document.querySelector('.sparse input');
  const ctx = canvas.getContext('2d');
  const xyz = Float32Array.from(data, (c) => (c.charCodeAt(0) - 128) / 250);
  function render() {
    const angle = (+slider.value * Math.PI) / 180;
    const s = Math.sin(angle),
      c = Math.cos(angle);
    ctx.clearRect(0, 0, 800, 800);
    ctx.fillStyle = getComputedStyle(canvas).color;
    for (let i = 0; i < xyz.length; i += 3) {
      const x = xyz[i] * c + xyz[i + 2] * s;
      const z = xyz[i + 2] * c - xyz[i] * s;
      const y = xyz[i + 1] * 0.994 - z * 0.11;
      ctx.globalAlpha = Math.min(1, 0.64 + z * 1.04);
      ctx.beginPath();
      ctx.arc(400 + x * 640, 400 - y * 640, 5.6 + z * 4, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  slider.addEventListener('input', render);
  window.addEventListener('themechange', render);
  render();
})();
