(() => {
    const repositoryPath = '/Verkoop/';
    const pathname = window.location.pathname;
    const isRepositorySubpath =
        pathname === '/Verkoop' || pathname.startsWith(repositoryPath);
    const basePath =
        window.location.hostname.endsWith('.github.io') || isRepositorySubpath
            ? repositoryPath
            : '/';

    function resolve(path) {
        const relativePath = path
            .replace(/^\/+/, '')
            .replace(/^Verkoop\//, '');
        return `${basePath}${relativePath}`;
    }

    function apply(root = document) {
        root.querySelectorAll('[data-route]').forEach((element) => {
            element.setAttribute('href', resolve(element.dataset.route));
        });

        root.querySelectorAll('[data-asset]').forEach((element) => {
            element.setAttribute('src', resolve(element.dataset.asset));
        });
    }

    window.VerkoopPaths = Object.freeze({ basePath, resolve, apply });
})();
