#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);for(int i=n-2;i>=0;i--)a[i]+=a[i+1];for(auto x:a)printf("%lld ",x);puts("");}
