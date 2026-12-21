import { Card } from 'client/components/Form/Card';
import Row from 'client/components/Form/Row';
import colors from 'client/styles/colors';
import { REQUIRED } from 'client/analysis/rules/social-tags';

const cardStyles = `
  .color-field {
    border-radius: 4px;
    &:hover {
      color: ${colors.primary};
    }
  }
`;

const SocialTagsCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const tags = props.data;
  return (
    <Card heading={props.title} actionButtons={props.actionButtons} styles={cardStyles}>
      <Row lbl="页面标题" val={tags.title || '未设置'} />
      <Row lbl="页面描述" plaintext={tags.description || '未设置'} />
      {tags.keywords && <Row lbl="关键词" val={tags.keywords} />}
      <Row lbl="最终页面" plaintext={tags.pageUrl} />
      <Row
        lbl="规范网址"
        plaintext={tags.canonicalUrl || (tags.canonicalCount ? '地址无效' : '未声明')}
      />
      {tags.canonicalCount > 1 && <p>发现多条 canonical，请检查是否存在冲突。</p>}
      {tags.robots && <Row lbl="通用抓取指令" val={tags.robots} />}
      {tags.googlebot && <Row lbl="Googlebot 指令" val={tags.googlebot} />}
      {tags.noindex && (
        <p>
          {tags.indexConflict && '发现冲突的索引指令，Google 采用更严格的限制。'}
          页面标签要求 Googlebot 不将此页编入索引（noindex）。
        </p>
      )}
      {REQUIRED.map(([key, label]) => (
        <Row
          key={key}
          lbl={label}
          val={tags[key] || '未设置'}
          status={tags[key] ? 'pass' : 'warning'}
          term={key === 'twitterCard' ? 'twitter-card' : 'open-graph'}
        />
      ))}
      {tags.themeColor && (
        <Row>
          <span className="lbl">主题颜色</span>
          <span className="val color-field" style={{ background: tags.themeColor }}>
            {tags.themeColor}
          </span>
        </Row>
      )}
      {tags.twitterSite && (
        <Row
          lbl="X 账号"
          val={tags.xHandle ? `@${tags.xHandle}` : tags.twitterSite}
          link={tags.xHandle && `https://x.com/${tags.xHandle}`}
        />
      )}
      {tags.author && <Row lbl="作者" val={tags.author} />}
      {tags.publisher && <Row lbl="发布者" val={tags.publisher} />}
      {tags.generator && <Row lbl="生成工具" val={tags.generator} />}
      {tags.ogImage && (
        <a
          href={tags.ogImage}
          target="_blank"
          rel="noopener noreferrer"
          style={{ overflowWrap: 'anywhere' }}
        >
          打开预览图　{tags.ogImage}
        </a>
      )}
    </Card>
  );
};

export default SocialTagsCard;
