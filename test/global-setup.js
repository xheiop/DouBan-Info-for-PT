// src/const.js 依赖构建时由 YAML 生成的 src/config.json，测试前先生成一份
import { yamlToJSON } from '../scripts/helper.js';

export default () => {
  yamlToJSON();
};
