// @ew-color-picker/utils 同时存在 CJS/UMD 与 ESM 产物：
// - 外部化输出（ESM/CJS 包）时，Node 解析到 CJS，命名导入不可用，需要取 default；
// - IIFE 打包时，Rollup 解析到 ESM 文件，命名导出可用，没有 default。
// 这里用命名空间导入兼容两种形态，避免两端各自出错。
import * as utilsNamespace from "@ew-color-picker/utils";

type UtilsModule = typeof utilsNamespace;

const utils = ((utilsNamespace as unknown as { default?: UtilsModule }).default ??
  utilsNamespace) as UtilsModule;

export const {
  $,
  addClass,
  checkContainer,
  extend,
  handleClassName,
  isBoolean,
  isBrowser,
  isDom,
  isNumber,
  isObject,
  isString,
  isValidNumber,
  on,
  removeClass,
  warn,
} = utils;
