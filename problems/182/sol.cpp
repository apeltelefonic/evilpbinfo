#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<long long>>a(n,std::vector<long long>(m));for(auto&r:a)for(auto&x:r)scanf("%lld",&x);
for(int i=0;i<n;i++)for(int k=0;k<m;k++)printf("%lld ",a[i][i%2?m-1-k:k]);puts("");}
