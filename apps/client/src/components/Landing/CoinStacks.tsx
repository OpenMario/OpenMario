import { useState } from 'react';
import { Box, type BoxProps } from '@chakra-ui/react';
import {
   WAGE_BUCKET_SIZE,
   WAGE_BUCKET_START,
   WAGE_BUCKETS,
   WAGE_MEDIAN,
   WAGE_REPORTS
} from './data';

const TALLEST = Math.max(...WAGE_BUCKETS);
const LABEL_SPACE = 26;

interface CoinStacksProps extends BoxProps {
   columnWidth: number;
   coinHeight: number;
   /** Label every nth column on the wage axis. */
   tickEvery: number;
   fontSizePx: number;
}

/** Histogram of reported wages where every coin is one student's report. */
export function CoinStacks({
   columnWidth,
   coinHeight,
   tickEvery,
   fontSizePx,
   ...boxProps
}: CoinStacksProps) {
   const [active, setActive] = useState<number | null>(null);

   const coinWidth = columnWidth * 0.84;
   const width = columnWidth * WAGE_BUCKETS.length;
   const ground = LABEL_SPACE + TALLEST * coinHeight;
   const height = ground + LABEL_SPACE + 4;
   const medianColumn = Math.floor(
      (WAGE_MEDIAN - WAGE_BUCKET_START) / WAGE_BUCKET_SIZE
   );
   const labelled = active ?? medianColumn;
   const from = WAGE_BUCKET_START + labelled * WAGE_BUCKET_SIZE;
   const label =
      active === null
         ? `Median $${WAGE_MEDIAN}/hr`
         : `${WAGE_BUCKETS[active]} at $${from}–${from + 1}/hr`;
   const labelY = ground - (WAGE_BUCKETS[labelled] ?? 0) * coinHeight - 10;
   const labelX = Math.min(
      Math.max((labelled + 0.5) * columnWidth, fontSizePx * 4.5),
      width - fontSizePx * 4.5
   );

   return (
      <Box {...boxProps}>
         <svg
            viewBox={`0 0 ${width} ${height}`}
            width="100%"
            role="img"
            aria-label={`${WAGE_REPORTS} hourly wages reported by Drexel co-op students, from $12 to $56. The median is $${WAGE_MEDIAN} an hour.`}
            style={{ display: 'block', overflow: 'visible' }}
            onPointerLeave={() => setActive(null)}
         >
            {WAGE_BUCKETS.map((count, column) => {
               const wage = WAGE_BUCKET_START + column * WAGE_BUCKET_SIZE;
               return (
                  <g key={wage} onPointerEnter={() => setActive(column)}>
                     <rect
                        x={column * columnWidth}
                        y={0}
                        width={columnWidth}
                        height={height}
                        fill="transparent"
                     />
                     <g
                        className="landing-coins"
                        style={{ animationDelay: `${column * 22}ms` }}
                        opacity={active === null || active === column ? 1 : 0.5}
                     >
                        {Array.from({ length: count }, (_, coin) => (
                           <rect
                              key={coin}
                              x={
                                 column * columnWidth +
                                 (columnWidth - coinWidth) / 2 +
                                 // Nudge coins so stacks read as piled by hand.
                                 (((coin * 7 + column * 3) % 5) - 2) *
                                    columnWidth *
                                    0.012
                              }
                              y={ground - (coin + 1) * coinHeight}
                              width={coinWidth}
                              height={coinHeight}
                              rx={coinHeight / 2}
                              fill="var(--chakra-colors-yellow-300)"
                              stroke="var(--chakra-colors-yellow-900)"
                              strokeWidth={coinHeight * 0.17}
                           />
                        ))}
                     </g>
                     {column % tickEvery === 0 && (
                        <text
                           x={(column + 0.5) * columnWidth}
                           y={ground + LABEL_SPACE - 4}
                           textAnchor="middle"
                           fontSize={fontSizePx}
                           fill="currentColor"
                        >
                           ${wage}
                        </text>
                     )}
                  </g>
               );
            })}
            <line
               x1={0}
               x2={width}
               y1={ground}
               y2={ground}
               stroke="currentColor"
               strokeWidth={2}
            />
            <text
               x={labelX}
               y={labelY}
               textAnchor="middle"
               fontSize={fontSizePx * 1.1}
               fontWeight={700}
               fill="currentColor"
               pointerEvents="none"
            >
               {label}
            </text>
         </svg>
      </Box>
   );
}
