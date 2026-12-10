#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<long long>>a(n,std::vector<long long>(m));for(auto&r:a)for(auto&x:r)scanf("%lld",&x);long long best=a[0][0];
for(int top=0;top<n;top++){std::vector<long long>col(m,0);for(int bot=top;bot<n;bot++){long long cur=0,b=-4e18;for(int j=0;j<m;j++){col[j]+=a[bot][j];cur=std::max(col[j],cur+col[j]);b=std::max(b,cur);}best=std::max(best,b);}}printf("%lld\n",best);}
