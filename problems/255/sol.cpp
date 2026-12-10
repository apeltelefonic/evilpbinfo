#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>p(n+1),d(n+1,0);for(int i=1;i<=n;i++)scanf("%lld",&p[i]);for(int i=1;i<=n;i++)for(int j=1;j<=i;j++)if(d[i-j]+p[j]>d[i])d[i]=d[i-j]+p[j];printf("%lld\n",d[n]);}
