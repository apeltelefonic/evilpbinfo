#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*379);
if(t==1){puts("7\n1 2 2 2 5 7 7\n3\n2 7 4");return 0;}
int n=t<4?20:200000;long long L=t<4?5:t<7?1000:1000000000;if(t==7)L=0;vector<long long>a(n);for(auto&x:a)x=(long long)(r()%(2*L+1))-L;sort(a.begin(),a.end());
printf("%d\n",n);for(auto x:a)printf("%lld ",x);printf("\n%d\n",n);for(int i=0;i<n;i++)printf("%lld ",(long long)(r()%(2*L+3))-L-1);puts("");}
