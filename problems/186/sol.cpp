#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<long long>>a(n,std::vector<long long>(m));for(auto&r:a)for(auto&x:r)scanf("%lld",&x);
for(int s=0;s<=n+m-2;s++){for(int i=std::max(0,s-m+1);i<=std::min(n-1,s);i++)printf("%lld ",a[i][s-i]);puts("");}}
