#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);long long m=a[0];for(auto x:a)if(x<m)m=x;printf("%lld\n",m);for(int i=0;i<n;i++)if(a[i]==m)printf("%d ",i+1);puts("");}
