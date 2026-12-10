#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>a(n);long long s=0;for(auto&x:a){scanf("%lld",&x);s+=x;}int c=0;for(auto x:a)if(x*n>s)c++;printf("%d\n",c);}
