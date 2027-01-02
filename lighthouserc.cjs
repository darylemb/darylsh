/** @type {import('@lhci/cli').Config} */
module.exports = {
    ci: {
        collect: {
            staticDistDir: "./dist",
            url: [
                "http://localhost/es/index.html",
                "http://localhost/en/index.html",
                "http://localhost/es/projects/index.html",
                "http://localhost/es/contact/index.html",
                "http://localhost/es/how-it-works/index.html",
            ],
            numberOfRuns: 1,
            settings: {
                chromeFlags: "--no-sandbox --disable-dev-shm-usage",
                skipAudits: ["uses-http2"],
            },
        },
        assert: {
            assertions: {
                "categories:performance": ["error", { minScore: 0.9 }],
                "categories:accessibility": ["error", { minScore: 0.95 }],
                "categories:best-practices": ["error", { minScore: 0.9 }],
                "categories:seo": ["error", { minScore: 0.9 }],
            },
        },
        upload: {
            target: "filesystem",
            outputDir: "./.lighthouseci",
        },
    },
};
