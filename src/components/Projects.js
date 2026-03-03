import React, { useRef, useEffect } from 'react';
import { projects } from '../data/projects';
import gsap from 'gsap';

const PROJECTS_PER_ROW = 9;
const TOTAL_ROWS = 10;

const Projects = () => {
    const sectionRef = useRef(null);
    const rowsRef = useRef([]);

    // Generate rows data by cycling through projects
    const rowsData = Array.from({ length: TOTAL_ROWS }, (_, rowIndex) =>
        Array.from({ length: PROJECTS_PER_ROW }, (_, projectIndex) => {
            const dataIndex = (rowIndex * PROJECTS_PER_ROW + projectIndex) % projects.length;
            return projects[dataIndex];
        })
    );

    // Detect mobile
    const isMobile = () => window.innerWidth < 1000;

    const offsetsRef = useRef(new Array(TOTAL_ROWS).fill(0));
    const dragStatesRef = useRef(new Array(TOTAL_ROWS).fill({ isDragging: false, startX: 0, currentOffset: 0 }));

    useEffect(() => {
        const section = sectionRef.current;
        const rows = rowsRef.current;
        if (!section || rows.length === 0) return;

        let rowStartWidth = 125;
        let rowEndWidth = 500;
        if (isMobile()) {
            rowStartWidth = 250;
            rowEndWidth = 750;
        }

        // Temporarily expand first row to measure height
        const firstRow = rows[0];
        const originalWidth = firstRow.style.width;
        firstRow.style.width = `${rowEndWidth}%`;
        const expandedRowHeight = firstRow.offsetHeight;
        firstRow.style.width = originalWidth;

        // Get computed styles for gap and padding
        const computedStyle = getComputedStyle(section);
        const gap = parseFloat(computedStyle.gap) || 0;
        const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
        const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;

        // Set fixed height for section to lock scroll distance
        const totalHeight = (expandedRowHeight * TOTAL_ROWS) + (gap * (TOTAL_ROWS - 1)) + (paddingTop + paddingBottom);
        section.style.height = `${totalHeight}px`;

        // Scroll update function
        const onScrollUpdate = () => {
            const scrollY = window.scrollY;
            const innerHeight = window.innerHeight;

            for (let i = 0; i < rows.length; i++) {
                const row = rows[i];
                if (!row) continue;

                const { top: rowTop } = row.getBoundingClientRect();
                const absoluteTop = rowTop + scrollY;

                // Vertical Expansion Logic
                const start = absoluteTop - innerHeight;
                const end = absoluteTop;
                const range = end - start;

                let progress = (scrollY - start) / range;
                progress = Math.max(0, Math.min(1, progress));

                const width = rowStartWidth + progress * (rowEndWidth - rowStartWidth);

                // Combine width expansion and horizontal swipe offset
                gsap.set(row, {
                    width: `${width}%`,
                    x: offsetsRef.current[i]
                });
            }
        };

        // Add to GSAP ticker for smooth updates
        gsap.ticker.add(onScrollUpdate);

        const onResize = () => {
            rowStartWidth = isMobile() ? 250 : 125;
            rowEndWidth = isMobile() ? 750 : 500;
            firstRow.style.width = `${rowEndWidth}%`;
            const newExpandedHeight = firstRow.offsetHeight;
            firstRow.style.width = originalWidth;
            const newTotalHeight = (newExpandedHeight * TOTAL_ROWS) + (gap * (TOTAL_ROWS - 1)) + (paddingTop + paddingBottom);
            section.style.height = `${newTotalHeight}px`;
        };

        window.addEventListener('resize', onResize);
        onResize();

        return () => {
            gsap.ticker.remove(onScrollUpdate);
            window.removeEventListener('resize', onResize);
        };
    }, []);

    const handleDragStart = (e, rowIndex) => {
        const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
        dragStatesRef.current[rowIndex] = {
            isDragging: true,
            startX: clientX,
            initialOffset: offsetsRef.current[rowIndex]
        };
        e.currentTarget.classList.add('grabbing');
    };

    const handleDragMove = (e, rowIndex) => {
        const drag = dragStatesRef.current[rowIndex];
        if (!drag.isDragging) return;

        const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
        const deltaX = clientX - drag.startX;
        offsetsRef.current[rowIndex] = drag.initialOffset + deltaX;
    };

    const handleDragEnd = (_, rowIndex) => {
        if (!dragStatesRef.current[rowIndex].isDragging) return;
        dragStatesRef.current[rowIndex].isDragging = false;
        const row = rowsRef.current[rowIndex];
        if (row) row.classList.remove('grabbing');
    };

    return (
        <section
            ref={sectionRef}
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2rem',
                padding: '2rem 0',
                width: '100%',
                overflow: 'hidden',
                userSelect: 'none', // Prevent text selection during drag
            }}
        >
            {rowsData.map((rowProjects, rowIndex) => (
                <div
                    key={rowIndex}
                    className="projects-row"
                    ref={(el) => (rowsRef.current[rowIndex] = el)}
                    onMouseDown={(e) => handleDragStart(e, rowIndex)}
                    onMouseMove={(e) => handleDragMove(e, rowIndex)}
                    onMouseUp={(e) => handleDragEnd(e, rowIndex)}
                    onMouseLeave={(e) => handleDragEnd(e, rowIndex)}
                    onTouchStart={(e) => handleDragStart(e, rowIndex)}
                    onTouchMove={(e) => handleDragMove(e, rowIndex)}
                    onTouchEnd={(e) => handleDragEnd(e, rowIndex)}
                    style={{
                        display: 'flex',
                        gap: '1rem',
                        width: '125%',
                        justifyContent: 'center',
                        cursor: 'grab',
                    }}
                >
                    {rowProjects.map((project, projectIndex) => (
                        <div
                            key={projectIndex}
                            className="project-item"
                            style={{
                                flex: 1,
                                aspectRatio: '7/5',
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                                pointerEvents: 'none', // Let parent handle drag
                            }}
                        >
                            <div style={{ flex: 1, overflow: 'hidden' }}>
                                <img src={project.path} alt={project.name} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', flex: '0' }}>
                                <span>{project.name}</span>
                                <span>{project.year}</span>
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </section>
    );
};

export default Projects;