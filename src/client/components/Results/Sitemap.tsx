import { Card } from 'client/components/Form/Card';
import Row, { ExpandableRow } from 'client/components/Form/Row';
import { useState } from 'react';
import { getPath } from 'client/utils/result-processor';

// Rows shown when a page is expanded, skipping any the sitemap leaves out
const details = (page: any) =>
  [
    { lbl: '最后修改', val: page.lastmod?.[0] },
    { lbl: '更新频率', val: page.changefreq?.[0] },
    { lbl: '优先级', val: page.priority?.[0] },
  ].filter((row) => row.val);

const SitemapCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const [limit, setLimit] = useState(50);
  const pages = props.data.url || props.data.urlset?.url || [];
  const sitemaps = props.data.sitemapindex?.sitemap || [];
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Row lbl="本次读取的网址条目" val={pages.length} />
      <Row lbl="成功读取的地图文件" val={props.data.sources?.length ?? 1} />
      {props.data.limited && <p>已达到文件、层级或条目上限，以下仅为部分结果。</p>}
      {props.data.warnings?.map((warning: string) => (
        <p key={warning}>{warning}</p>
      ))}
      {!!props.data.invalid && (
        <p>已排除 {props.data.invalid} 条无效网址，请检查 loc 是否为完整的 HTTP 或 HTTPS 网址。</p>
      )}
      {!!props.data.failed && (
        <p>有 {props.data.failed} 项读取失败或格式不完整，统计可能有遗漏。</p>
      )}
      <p>条目数不代表搜索引擎实际收录数。</p>
      <details>
        <summary>查看来源与子地图（发现 {sitemaps.length} 个子地图）</summary>
        {[
          ...new Set<string>([
            ...(props.data.sources || []),
            ...sitemaps.map((s: any) => s.loc[0]),
          ]),
        ].map((url) => (
          <Row key={url} plaintext={url} />
        ))}
      </details>
      {pages.slice(0, limit).map((page: any, index: number) => (
        <ExpandableRow
          key={index}
          lbl={getPath(page.loc[0])}
          rowList={[{ lbl: '完整网址', plaintext: page.loc[0] }, ...details(page)]}
        />
      ))}
      {limit < pages.length && (
        <button type="button" onClick={() => setLimit(limit + 50)}>
          显示更多网址
        </button>
      )}
    </Card>
  );
};

export default SitemapCard;
