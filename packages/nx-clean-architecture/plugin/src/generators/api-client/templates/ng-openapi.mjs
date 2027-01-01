export default {
  clientName: '<%= service %>',
  input: '<%= rootPrefix %>microservices/<%= service %>/openapi.json',
  output: './src/generated',
  options: {
    dateType: 'string',
    enumStyle: 'union',
    generateServices: true,
  },
};
