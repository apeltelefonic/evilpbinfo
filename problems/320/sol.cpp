#include <cstdio>
#include <vector>
int main(){int n;long long X;scanf("%d %lld",&n,&X);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);int i=0,j=n-1;long long c=0;
while(i<j){long long s=a[i]+a[j];if(s<X)i++;else if(s>X)j--;else{if(a[i]==a[j]){long long k=j-i+1;c+=k*(k-1)/2;break;}int i2=i,j2=j;while(a[i2]==a[i])i2++;while(a[j2]==a[j])j2--;c+=(long long)(i2-i)*(j-j2);i=i2;j=j2;}}printf("%lld\n",c);}
