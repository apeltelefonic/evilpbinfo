#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<long long>s(m,0);for(int i=0;i<n;i++)for(int j=0;j<m;j++){long long x;scanf("%lld",&x);s[j]+=x;}for(auto x:s)printf("%lld ",x);puts("");}
