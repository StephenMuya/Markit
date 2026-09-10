import { useEffect, useRef } from "react";

/**
 * NodesBackground
 * Renders an animated connected lines and nodes (plexus) network on HTML5 Canvas.
 * Applied exclusively along the bottom of the section:
 * Spans from bottom-left, curves inwards towards the center, then descends to bottom-right.
 * Uses curated theme colors: sky-400, cyan-400, blue-400, indigo-400, and pure white.
 */
export default function NodesBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    // Color palette blending with our theme
    const themeColors = [
      { r: 56, g: 189, b: 248, hex: "#38bdf8" }, // sky-400
      { r: 34, g: 211, b: 238, hex: "#22d3ee" }, // cyan-400
      { r: 96, g: 165, b: 250, hex: "#60a5fa" }, // blue-400
      { r: 129, g: 140, b: 248, hex: "#818cf8" }, // indigo-400
      { r: 255, g: 255, b: 255, hex: "#ffffff" }, // pure white
    ];

    // Responsive node count for the curved bottom band
    const getNodeCount = (w) => {
      if (w < 640) return 42;
      if (w < 1024) return 68;
      return 95;
    };

    let nodeCount = getNodeCount(width);
    let nodes = [];

    // The baseline curve: starts bottom-left (y ~ height-40),
    // curves inwards into the section towards center (y ~ height - 250),
    // then descends to bottom-right (y ~ height-40).
    const getCurveY = (x, w, h) => {
      const normX = Math.max(0, Math.min(1, x / w));
      // Sinusoidal inward curve from bottom-left to bottom-right
      const inwardArc = Math.sin(normX * Math.PI);
      return h - (45 + inwardArc * (h * 0.48));
    };

    const createNode = () => {
      const colorObj = themeColors[Math.floor(Math.random() * themeColors.length)];
      const isHub = Math.random() < 0.15; // 15% are prominent glowing hubs
      const x = Math.random() * width;
      const centerY = getCurveY(x, width, height);
      // Band spread around the curve (+/- 90px)
      const y = Math.max(10, Math.min(height - 10, centerY + (Math.random() - 0.5) * 180));

      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.35,
        radius: isHub ? 3.5 + Math.random() * 1.5 : 1.2 + Math.random() * 1.8,
        isHub,
        color: colorObj,
        pulseOffset: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.03,
      };
    };

    const initNodes = () => {
      nodes = Array.from({ length: nodeCount }, createNode);
    };

    initNodes();

    // Resize handler
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
      nodeCount = getNodeCount(width);
      initNodes();
    };

    window.addEventListener("resize", handleResize);

    // Mouse proximity interaction within bottom area
    const mouse = { x: -9999, y: -9999, radius: 150 };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const parent = canvas.parentElement;
    if (parent) {
      parent.addEventListener("mousemove", handleMouseMove);
      parent.addEventListener("mouseleave", handleMouseLeave);
    }

    // Visibility Observer to save CPU when off-screen
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !animationFrameId) {
          loop();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    let time = 0;
    const connectionDistance = 135;

    const loop = () => {
      if (!isVisible) {
        animationFrameId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      time += 1;

      // Update node positions and softly constrain to the curved bottom band
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        node.x += node.vx;
        node.y += node.vy;

        // Horizontal wrap / bounce
        if (node.x < 0) {
          node.x = 0;
          node.vx *= -1;
        } else if (node.x > width) {
          node.x = width;
          node.vx *= -1;
        }

        // Soft vertical guidance toward the curve
        const curveTargetY = getCurveY(node.x, width, height);
        const distFromCurve = node.y - curveTargetY;
        if (distFromCurve < -100) {
          node.vy += 0.018; // Pull down toward curve
        } else if (distFromCurve > 100) {
          node.vy -= 0.018; // Pull up toward curve
        }

        // Hard boundary protection at absolute top and bottom
        if (node.y < 15) {
          node.y = 15;
          node.vy = Math.abs(node.vy);
        } else if (node.y > height - 10) {
          node.y = height - 10;
          node.vy = -Math.abs(node.vy);
        }

        // Gentle mouse repel
        const dx = node.x - mouse.x;
        const dy = node.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius && dist > 0) {
          const force = (mouse.radius - dist) / mouse.radius;
          node.x += (dx / dist) * force * 1.5;
          node.y += (dy / dist) * force * 1.5;
        }
      }

      // Draw connecting lines between close nodes
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * 0.32;

            // Gradient line matching node colors
            const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
            grad.addColorStop(0, `rgba(${a.color.r}, ${a.color.g}, ${a.color.b}, ${alpha})`);
            grad.addColorStop(1, `rgba(${b.color.r}, ${b.color.g}, ${b.color.b}, ${alpha})`);

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = grad;
            ctx.lineWidth = Math.max(0.4, (1 - dist / connectionDistance) * 1.15);
            ctx.stroke();
          }
        }

        // Connection to mouse
        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < mouse.radius) {
          const malpha = (1 - mdist / mouse.radius) * 0.45;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${malpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Draw nodes & glowing halos
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const pulse = Math.sin(time * node.pulseSpeed + node.pulseOffset);
        const currentRadius = node.radius + (node.isHub ? pulse * 0.8 : pulse * 0.3);

        // Radiant glow halo for hubs and larger nodes
        if (node.isHub || node.radius > 2.5) {
          const haloRadius = currentRadius * 3.8;
          const haloGrad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, haloRadius);
          haloGrad.addColorStop(0, `rgba(${node.color.r}, ${node.color.g}, ${node.color.b}, 0.55)`);
          haloGrad.addColorStop(
            0.4,
            `rgba(${node.color.r}, ${node.color.g}, ${node.color.b}, 0.2)`
          );
          haloGrad.addColorStop(1, `rgba(${node.color.r}, ${node.color.g}, ${node.color.b}, 0)`);

          ctx.beginPath();
          ctx.arc(node.x, node.y, haloRadius, 0, Math.PI * 2);
          ctx.fillStyle = haloGrad;
          ctx.fill();
        }

        // Core node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, Math.max(0.8, currentRadius), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${node.color.r}, ${node.color.g}, ${node.color.b}, 0.95)`;
        ctx.shadowColor = `rgba(${node.color.r}, ${node.color.g}, ${node.color.b}, 0.8)`;
        ctx.shadowBlur = node.isHub ? 10 : 4;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (parent) {
        parent.removeEventListener("mousemove", handleMouseMove);
        parent.removeEventListener("mouseleave", handleMouseLeave);
      }
      observer.disconnect();
    };
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[480px] w-full overflow-hidden [mask-image:linear-gradient(to_top,black_70%,transparent_100%)] select-none sm:h-[560px]"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
