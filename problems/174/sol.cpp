#include <cstdio>
#include <vector>
int main(){int n,m;long long k;scanf("%d %d %lld",&n,&m,&k);std::vector<long long>a(n),b(m);for(auto&x:a)scanf("%lld",&x);for(auto&x:b)scanf("%lld",&x);
int i=0,j=0;long long x=0;while(k--){if(j>=m||(i<n&&a[i]<=b[j]))x=a[i++];else x=b[j++];}printf("%lld\n",x);}
