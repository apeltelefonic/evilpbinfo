#include <cstdio>
#include <vector>
long long g(long long a,long long b){while(b){long long r=a%b;a=b;b=r;}return a;}
int main(){int n;scanf("%d",&n);std::vector<long long>a(n);long long d=0;for(auto&x:a){scanf("%lld",&x);d=g(d,x);}int c=0;for(auto x:a)if(x==d)c++;printf("%lld %d\n",d,c);}
