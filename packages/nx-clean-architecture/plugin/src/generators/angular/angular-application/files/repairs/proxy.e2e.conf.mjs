export default {
  '/api': {
    target: '<%= apiOrigin %>',
    secure: false,
    changeOrigin: true,
    bypass(req) {
      if (req.headers.accept?.includes('text/html')) {
        return '/index.html';
      }
    },
  },
};
