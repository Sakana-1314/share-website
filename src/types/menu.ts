import type { Component } from 'vue';

export type MenuItem = {
  /** 稳定的动作标识，由使用方处理 */
  key: string;
  label: string;
  icon?: Component;
  /** 在该项上方画一条分隔线 */
  separator?: boolean;
  disabled?: boolean;
};
