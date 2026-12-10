#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1117);
if(t==1){puts("6 6\n1 2 3 3 4 5");return 0;}
if(t==2){puts("1 2\n1");return 0;}
if(t==3){puts("4 10\n5 5 5 5");return 0;}
int n=t<5?20:1000000;long long L=t<5?10:t==5?0:t==6?10:t==7?1000:1000000000;vector<long long>a(n);for(auto&x:a)x=(long long)(r()%(2*L+1))-L;sort(a.begin(),a.end());
long long X=t==5?0:a[r()%n]+a[r()%n];printf("%d %lld\n",n,X);for(auto x:a)printf("%lld ",x);puts("");}
