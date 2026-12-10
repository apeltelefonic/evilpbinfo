#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);for(int i=0;i<n;i++){if(i&&(a[i-1]+a[i])%2==0)printf("%lld ",(a[i-1]+a[i])/2);printf("%lld ",a[i]);}puts("");}
