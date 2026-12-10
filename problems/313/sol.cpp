#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<std::vector<long long>>c(n,std::vector<long long>(n));for(auto&r:c)for(auto&x:r)scanf("%lld",&x);if(n==1){puts("0");return 0;}
const long long INF=4e18;std::vector<std::vector<long long>>d(1<<n,std::vector<long long>(n,INF));d[1][0]=0;
for(int m=1;m<(1<<n);m++)if(m&1)for(int i=0;i<n;i++)if(d[m][i]<INF&&(m>>i&1))for(int j=0;j<n;j++)if(!(m>>j&1))d[m|1<<j][j]=std::min(d[m|1<<j][j],d[m][i]+c[i][j]);
long long b=INF;for(int i=1;i<n;i++)b=std::min(b,d[(1<<n)-1][i]+c[i][0]);printf("%lld\n",b);}
