import * as React from 'react';
import { motion, PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import { Testimonial } from '../../data/content';

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

interface TestimonialCarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  testimonials: Testimonial[];
  showArrows?: boolean;
  showDots?: boolean;
}

const TestimonialCarousel = React.forwardRef<
  HTMLDivElement,
  TestimonialCarouselProps
>(
  (
    { className, testimonials, showArrows = true, showDots = true, ...props },
    ref
  ) => {
    const [currentIndex, setCurrentIndex] = React.useState(0);
    const [exitX, setExitX] = React.useState<number>(0);

    const goNext = () => {
      setExitX(-240);
      window.setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
        setExitX(0);
      }, 180);
    };

    const goPrev = () => {
      setExitX(240);
      window.setTimeout(() => {
        setCurrentIndex(
          (prev) => (prev - 1 + testimonials.length) % testimonials.length
        );
        setExitX(0);
      }, 180);
    };

    const handleDragEnd = (
      _event: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo
    ) => {
      if (Math.abs(info.offset.x) > 85) {
        const direction = info.offset.x < 0 ? 1 : -1;
        setExitX(info.offset.x);
        window.setTimeout(() => {
          setCurrentIndex(
            (prev) => (prev + direction + testimonials.length) % testimonials.length
          );
          setExitX(0);
        }, 180);
      }
    };

    return (
      <div
        ref={ref}
        className={cn(
          'w-full flex flex-col items-center justify-center py-4',
          className
        )}
        {...props}
      >
        <div className="relative w-full max-w-[600px] sm:max-w-[640px] h-[290px] sm:h-[280px]">
          {testimonials.map((testimonial, index) => {
            const isCurrentCard = index === currentIndex;
            const isNextCard =
              index === (currentIndex + 1) % testimonials.length;
            const isThirdCard =
              index === (currentIndex + 2) % testimonials.length;

            if (!isCurrentCard && !isNextCard && !isThirdCard) return null;

            return (
              <motion.div
                key={testimonial.id}
                className={cn(
                  'absolute inset-0 rounded-2xl cursor-grab active:cursor-grabbing select-none',
                  'bg-white border border-[#E6DDD3] shadow-[0_18px_45px_rgba(5,19,32,0.09)]'
                )}
                style={{
                  zIndex: isCurrentCard ? 3 : isNextCard ? 2 : 1,
                }}
                drag={isCurrentCard ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.7}
                onDragEnd={isCurrentCard ? handleDragEnd : undefined}
                initial={{
                  scale: 0.95,
                  opacity: 0,
                  y: isCurrentCard ? 0 : isNextCard ? 10 : 20,
                  rotate: isCurrentCard ? 0 : isNextCard ? -2 : -4,
                }}
                animate={{
                  scale: isCurrentCard ? 1 : isNextCard ? 0.96 : 0.92,
                  opacity: isCurrentCard ? 1 : isNextCard ? 0.72 : 0.42,
                  x: isCurrentCard ? exitX : 0,
                  y: isCurrentCard ? 0 : isNextCard ? 10 : 20,
                  rotate: isCurrentCard ? exitX / 20 : isNextCard ? -2 : -4,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 22,
                }}
              >
                {showArrows && isCurrentCard && (
                  <div className="absolute inset-x-0 top-4 flex justify-between px-5 z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goPrev();
                      }}
                      aria-label="Previous testimonial"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF4EE] border border-[#E6DDD3] text-[#475467] hover:text-[#046A28] hover:border-[#046A28] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goNext();
                      }}
                      aria-label="Next testimonial"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF4EE] border border-[#E6DDD3] text-[#475467] hover:text-[#046A28] hover:border-[#046A28] transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="h-full px-6 sm:px-8 py-6 flex flex-col items-center justify-center text-center">
                  {/* User DP Image (with initials fallback) */}
                  {testimonial.avatar ? (
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-14 h-14 rounded-full object-cover ring-4 ring-[#ECFDF1] border border-[#E6DDD3] mb-2.5 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#051320] text-white font-display text-sm font-bold flex items-center justify-center ring-4 ring-[#ECFDF1] mb-2.5 shrink-0">
                      {testimonial.initials}
                    </div>
                  )}

                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#046A28] mb-1.5">
                    <Quote className="w-3.5 h-3.5" />
                    <span>{testimonial.title}</span>
                  </div>

                  <p className="text-sm text-[#344054] leading-relaxed line-clamp-4 mb-3">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>

                  <div className="mt-auto">
                    <div className="font-display text-sm font-bold text-[#051320]">
                      {testimonial.name}
                    </div>
                    <div className="text-xs text-[#606060]">
                      {testimonial.role} · {testimonial.location}
                    </div>
                    <div className="text-[11px] font-semibold text-[#046A28] mt-0.5">
                      {testimonial.outcome}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {showDots && (
          <div className="mt-9 flex justify-center gap-2">
            {testimonials.map((t, index) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCurrentIndex(index)}
                aria-label={`View testimonial from ${t.name}`}
                className={cn(
                  'h-2 rounded-full transition-all cursor-pointer',
                  index === currentIndex
                    ? 'w-6 bg-[#046A28]'
                    : 'w-2 bg-[#D0C5B9] hover:bg-[#046A28]/50'
                )}
              />
            ))}
          </div>
        )}
      </div>
    );
  }
);

TestimonialCarousel.displayName = 'TestimonialCarousel';

export { TestimonialCarousel };
