import type { GitHubAsset } from '../types/github';

const TEXT_OR_MARKDOWN_FILE = /\.(?:txt|md)$/i;
const SHA256_FILE = /\.sha256$/i;
const SIGNATURE_FILE = /\.sig$/i;
const SMALL_FILE_MIN_SIZE = 2 * 1024;
/** SHA256SUMS、checksums.txt 这类没有扩展名的校验清单也要挡掉 */
const CHECKSUM_NAME = /^(?:sha\d*sums?|checksums?|md5sums?|hashes)(?:\.[a-z0-9]+)?$/i;

export const isTextOrMarkdownAsset = (asset: GitHubAsset) => TEXT_OR_MARKDOWN_FILE.test(asset.name);

export const isSha256Asset = (asset: GitHubAsset) => SHA256_FILE.test(asset.name);

export const isSignatureAsset = (asset: GitHubAsset) => SIGNATURE_FILE.test(asset.name);

export const isChecksumAsset = (asset: GitHubAsset) => CHECKSUM_NAME.test(asset.name.trim());

export const isSmallAsset = (asset: GitHubAsset) => asset.size < SMALL_FILE_MIN_SIZE;

export const getVisibleAssets = (assets: GitHubAsset[], ignoreTextMarkdownAssets = true) => {
  return assets.filter((asset) => (
    !isSha256Asset(asset)
    && !isSignatureAsset(asset)
    && !isChecksumAsset(asset)
    && !isSmallAsset(asset)
    && (!ignoreTextMarkdownAssets || !isTextOrMarkdownAsset(asset))
  ));
};

export const countVisibleAssets = (assets: GitHubAsset[], ignoreTextMarkdownAssets = true) => {
  return getVisibleAssets(assets, ignoreTextMarkdownAssets).length;
};
