#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("3\n1 5 9\n10 2 4\n"); return 0; }
 auto pa=[&](vector<long long>&a){ for(size_t i=0;i<a.size();i++) printf("%lld%c",a[i],i+1==a.size()?'\n':' '); };
 int n= t==2?1: t<=4? R(2,8): t<=6?1000:200000; long long M= t==3?10:1000000000; vector<long long>a(n),b(n); for(auto&x:a)x=R(0,M); for(auto&x:b)x=R(0,M); if(t==9){for(auto&x:a)x=0;for(auto&x:b)x=1000000000;} if(t==7){ b=a; shuffle(b.begin(),b.end(),r);} printf("%d\n",n); pa(a); pa(b);
}
