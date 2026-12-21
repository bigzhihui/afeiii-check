import { Card } from 'client/components/Form/Card';
import Row from 'client/components/Form/Row';
import { fromFinding } from 'client/components/misc/Icon';
import { checkHops, checkHttps } from 'client/analysis/rules/redirects';

const cardStyles = `
  .chain > div {
    justify-content: flex-start;
    align-items: baseline;
    flex-wrap: nowrap;
  }
`;

const RedirectsCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  // The API chain includes the original URL as its first entry
  const chain: string[] = props.data?.redirects || [];
  const statuses: number[] = props.data.statuses || [];
  const count = Math.max(chain.length - 1, 0);
  const upgrade = checkHttps(chain);
  return (
    <Card heading={props.title} actionButtons={props.actionButtons} styles={cardStyles}>
      <Row lbl="跳转次数" val={count || '无'} term="redirects" {...fromFinding(checkHops(chain))} />
      {upgrade && (
        <Row
          lbl="是否跳转到 HTTPS"
          val={upgrade.severity === 'pass'}
          term="https-redirect"
          {...fromFinding(upgrade)}
        />
      )}
      <div className="chain">
        {chain.map((url, index) => (
          <Row key={index}>
            <div style={{ overflowWrap: 'anywhere', minWidth: 0 }}>
              <strong>
                {index === count ? '最终响应' : '跳转'} {statuses[index]}
              </strong>
              　{url}
            </div>
          </Row>
        ))}
      </div>
      {statuses[count] >= 300 && statuses[count] < 400 && (
        <p>本次响应没有可继续跟随的跳转地址。</p>
      )}
      {statuses[count] >= 400 && <p>跳转已结束，但最终页面返回了错误状态。</p>}
    </Card>
  );
};

export default RedirectsCard;
