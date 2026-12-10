#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);const long long INF=1e18;std::vector<std::vector<long long>>d(n+1,std::vector<long long>(n+1,INF));for(int i=1;i<=n;i++)d[i][i]=0;
for(int i=0;i<m;i++){int x,y;long long c;scanf("%d %d %lld",&x,&y,&c);if(c<d[x][y])d[x][y]=c;}
for(int k=1;k<=n;k++)for(int i=1;i<=n;i++)if(d[i][k]<INF)for(int j=1;j<=n;j++)if(d[i][k]+d[k][j]<d[i][j])d[i][j]=d[i][k]+d[k][j];
for(int i=1;i<=n;i++){for(int j=1;j<=n;j++)printf("%lld ",d[i][j]>=INF?-1:d[i][j]);puts("");}}
