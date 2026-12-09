#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("7\n1 3 3 3 6 6 9\n4\n3 6 2 9\n"); return 0; }
 auto pa=[&](vector<long long>&a){ for(size_t i=0;i<a.size();i++) printf("%lld%c",a[i],i+1==a.size()?'\n':' '); };
 int n= t==2?1: t<=4? R(2,10): t<=6?1000:200000; int q= t<=4?R(1,10):200000; long long M= t<=7?(long long)n:1000000000; if(M>=1000000000)M=999999999; vector<long long>a(n); for(auto&x:a)x=R(-M,M); if(t==9) for(auto&x:a)x=5; sort(a.begin(),a.end()); printf("%d\n",n); pa(a); vector<long long>b(q); for(auto&x:b) x= r()%2? a[R(0,n-1)] : R(-M-1,M+1); if(t==10) for(auto&x:b)x=a[0]; printf("%d\n",q); pa(b);
}
