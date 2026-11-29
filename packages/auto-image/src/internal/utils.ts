// 与 viewer 相同：utils 同时提供 CJS/UMD 与 ESM 产物，
// 用命名空间导入兼容“外部化时取 default”与“IIFE 打包时直接取命名导出”两种情况
import * as utilsNamespace from "@ew-color-picker/utils";

type UtilsModule = typeof utilsNamespace;

const utils = ((utilsNamespace as unknown as { default?: UtilsModule }).default ??
  utilsNamespace) as UtilsModule;

export const {
  $,
  checkContainer,
  getRect,
  isBoolean,
  isBrowser,
  isString,
  on,
  warn,
} = utils;
