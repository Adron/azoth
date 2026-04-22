import { defineConfig } from 'vitepress';

// https://vitepress.dev/reference/site-config
export default defineConfig({
    title: "Azoth",
    description: "Azoth documentation",
    lastUpdated: true,
    head: [
        ['link', {
            rel: 'icon',
            href: '/azoth-logo-black.svg',
            type: "image/svg+xml",
            media: '(prefers-color-scheme: light)',

        }],
        ['link', {
            rel: 'icon',
            href: '/azoth-logo-white.svg',
            type: "image/svg+xml",
            media: '(prefers-color-scheme: dark)',
        }],
        ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
        ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOriginIsolated: true }],
        ['link', {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300..800;1,300..800&display=swap'
        }],
    ],
    themeConfig: {
        outline: {
            level: [2, 4],
        },
        logo: {
            light: '/azoth-logo-black.svg',
            dark: '/azoth-logo-white.svg',
            alt: 'Azoth Logo',
        },
        nav: [
            { text: 'Get Started', link: '/intro' },
            { text: 'Mental Model', link: '/MENTAL-MODEL' },
            { text: 'Hypermedia', link: '/hypermedia' },
        ],
        sidebar: [
            {
                text: 'Get Started',
                items: [
                    { text: 'Introduction', link: '/intro' },
                ]
            },
            {
                text: 'Core Concepts',
                items: [
                    { text: 'Mental Model', link: '/MENTAL-MODEL' },
                    { text: 'Hypermedia', link: '/hypermedia' },
                ]
            },
            {
                text: 'Async Patterns',
                items: [
                    { text: 'Rendering Patterns', link: '/async-rendering-patterns' },
                    { text: 'Data Patterns', link: '/ASYNC-PATTERNS' },
                ]
            },
            {
                text: 'API Reference',
                items: [
                    { text: 'Maya Runtime', link: '/maya' },
                ]
            },
        ],

        socialLinks: [
            { icon: 'github', link: 'https://github.com/azothjs/azoth' }
        ]
    }
})
