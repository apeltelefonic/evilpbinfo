#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);bool p=true;for(int i=n-1;i>=0;i--){printf("%lld ",a[i]);if(a[i]!=a[n-1-i])p=false;}printf("\n%s\n",p?"DA":"NU");}
