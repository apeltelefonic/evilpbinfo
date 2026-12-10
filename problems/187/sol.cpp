#include <cstdio>
#include <vector>
int main(){int n,m,q;scanf("%d %d %d",&n,&m,&q);std::vector<std::vector<long long>>s(n+1,std::vector<long long>(m+1,0));
for(int i=1;i<=n;i++)for(int j=1;j<=m;j++){long long x;scanf("%lld",&x);s[i][j]=x+s[i-1][j]+s[i][j-1]-s[i-1][j-1];}
while(q--){int a,b,c,d;scanf("%d %d %d %d",&a,&b,&c,&d);printf("%lld\n",s[c][d]-s[a-1][d]-s[c][b-1]+s[a-1][b-1]);}}
