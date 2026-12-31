export default {
  clientName: '<%= service %>',
  input: 'microservices/<%= service %>/openapi.json',
  output: '<%= root %>/src/generated',
  options: {
    dateType: 'string',
    enumStyle: 'enum',
  },
};
