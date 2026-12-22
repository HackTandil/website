"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Partner = {
	name: string;
	logo: string;
	href?: string;
	category: string;
	invert?: boolean;
};

function PartnerCard({
	partner,
	index,
	ariaHidden,
}: {
	partner: Partner;
	index: number;
	ariaHidden?: boolean;
}) {
	const inner = (
		<>
			<span className="absolute left-4 top-4 font-mono text-[10px] tracking-[0.3em] text-foreground/55">
				{String(index + 1).padStart(2, "0")}
			</span>
			{partner.href && (
				<span className="absolute right-4 top-4 font-mono text-[10px] tracking-[0.3em] text-[var(--hud)] opacity-0 transition-opacity group-hover:opacity-100">
					VISIT ↗
				</span>
			)}
			<span className="flex h-14 items-center justify-center">
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={partner.logo}
					alt={ariaHidden ? "" : `${partner.name} logo`}
					className={`h-full w-auto max-w-[180px] object-contain opacity-75 transition-opacity group-hover:opacity-100${partner.invert ? " brightness-0 invert" : ""}`}
				/>
			</span>
			<div className="text-center">
				<h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-foreground/85 transition-colors group-hover:text-foreground">
					{partner.name.toUpperCase()}
				</h3>
				<p className="mt-1 text-[10px] text-foreground/50 line-clamp-1">
					{partner.category}
				</p>
			</div>
		</>
	);

	const cardClass =
		"group relative flex h-48 w-[260px] shrink-0 flex-col items-center justify-center gap-4 border-r border-border bg-card/20 p-6 transition-colors hover:bg-card/60 sm:w-[300px]";

	return (
		<li aria-hidden={ariaHidden || undefined} className="shrink-0">
			{partner.href ? (
				<a
					href={partner.href}
					target="_blank"
					rel="noreferrer"
					tabIndex={ariaHidden ? -1 : undefined}
					className={cardClass}
				>
					{inner}
				</a>
			) : (
				<div className={cardClass}>{inner}</div>
			)}
		</li>
	);
}

export function PartnersCarousel({ partners }: { partners: Partner[] }) {
	const trackRef = useRef<HTMLUListElement>(null);
	const offsetRef = useRef(0);
	const targetOffsetRef = useRef<number | null>(null);
	const hoveredRef = useRef(false);
	const [paused, setPaused] = useState(false);

	const wrapOffset = useCallback((value: number) => {
		const track = trackRef.current;
		if (!track) return value;
		const half = track.scrollWidth / 2;
		if (half <= 0) return 0;
		return ((value % half) + half) % half;
	}, []);

	const applyTransform = useCallback((value: number) => {
		const track = trackRef.current;
		if (!track) return;
		track.style.transform = `translate3d(${-value}px, 0, 0)`;
	}, []);

	useEffect(() => {
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		if (mq.matches) {
			setPaused(true);
		}
	}, []);

	useEffect(() => {
		let frameId = 0;
		let lastTime = performance.now();
		const speedPxPerSec = 55;

		const tick = (now: number) => {
			const dt = Math.min((now - lastTime) / 1000, 0.05);
			lastTime = now;

			if (targetOffsetRef.current !== null) {
				const diff = targetOffsetRef.current - offsetRef.current;
				if (Math.abs(diff) < 0.5) {
					offsetRef.current = wrapOffset(targetOffsetRef.current);
					targetOffsetRef.current = null;
				} else {
					offsetRef.current += diff * Math.min(1, dt * 12);
				}
				applyTransform(wrapOffset(offsetRef.current));
			} else if (!paused && !hoveredRef.current) {
				offsetRef.current = wrapOffset(offsetRef.current + speedPxPerSec * dt);
				applyTransform(offsetRef.current);
			}

			frameId = requestAnimationFrame(tick);
		};

		frameId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frameId);
	}, [paused, applyTransform, wrapOffset]);

	const step = (direction: -1 | 1) => {
		const cardWidth = window.innerWidth >= 640 ? 300 : 260;
		const base =
			targetOffsetRef.current !== null
				? targetOffsetRef.current
				: offsetRef.current;
		targetOffsetRef.current = base + direction * cardWidth;
	};

	const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
		if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 0) {
			e.preventDefault();
			targetOffsetRef.current = null;
			offsetRef.current = wrapOffset(offsetRef.current + e.deltaX);
			applyTransform(offsetRef.current);
		}
	};

	return (
		<div className="mt-12">
			{/* HUD bar */}
			<div className="flex items-center justify-between border border-b-0 border-border bg-card/30 px-4 py-2 font-mono text-[10px] tracking-[0.25em] text-foreground/60">
				<div className="flex items-center gap-2">
					<span
						className={`inline-block h-1.5 w-1.5 rounded-full ${paused ? "bg-foreground/40" : "bg-[var(--hud)] animate-pulse"}`}
					/>
					<span>
						FEED // {String(partners.length).padStart(2, "0")} NODES
					</span>
				</div>
				<div className="flex items-center gap-1.5">
					<button
						type="button"
						onClick={() => step(-1)}
						aria-label="Previous partner"
						className="border border-border bg-background/60 px-2 py-1 text-[10px] tracking-[0.2em] text-foreground/75 transition-colors hover:border-[var(--hud)] hover:text-[var(--hud)]"
					>
						←
					</button>
					<button
						type="button"
						onClick={() => step(1)}
						aria-label="Next partner"
						className="border border-border bg-background/60 px-2 py-1 text-[10px] tracking-[0.2em] text-foreground/75 transition-colors hover:border-[var(--hud)] hover:text-[var(--hud)]"
					>
						→
					</button>
					<button
						type="button"
						onClick={() => setPaused((p) => !p)}
						className="border border-border bg-background/60 px-2.5 py-1 text-[10px] tracking-[0.25em] text-foreground/75 transition-colors hover:border-[var(--hud)] hover:text-[var(--hud)]"
						aria-pressed={paused}
					>
						{paused ? "RESUME ▶" : "PAUSE ❚❚"}
					</button>
				</div>
			</div>

			{/* Carousel viewport */}
			<div
				className="relative overflow-hidden border border-border bg-background"
				onWheel={handleWheel}
				onMouseEnter={() => {
					hoveredRef.current = true;
				}}
				onMouseLeave={() => {
					hoveredRef.current = false;
				}}
				onFocus={() => {
					hoveredRef.current = true;
				}}
				onBlur={() => {
					hoveredRef.current = false;
				}}
			>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-background to-transparent sm:w-16"
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-background to-transparent sm:w-16"
				/>

				<ul ref={trackRef} className="flex w-max will-change-transform">
					{partners.map((p, i) => (
						<PartnerCard key={p.name} partner={p} index={i} />
					))}
					{partners.map((p, i) => (
						<PartnerCard
							key={`${p.name}-dup`}
							partner={p}
							index={i}
							ariaHidden
						/>
					))}
				</ul>
			</div>
		</div>
	);
}
