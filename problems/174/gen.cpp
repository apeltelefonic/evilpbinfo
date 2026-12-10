#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*197);
if(t==1){puts("3 4 5\n1 4 7\n2 3 6 8");return 0;}
int n=t<4?8:1000000,m=t<4?5:t==6?1:1000000;long long L=t<4?10:1000000000;
long long k=t==4?1:t==5?(long long)n+m:t==7?n:(long long)(r()%((long long)n+m))+1;
printf("%d %d %lld\n",n,m,k);for(int q=0;q<2;q++){int s=q?m:n;vector<long long>a(s);for(auto&x:a)x=(long long)(r()%(2*L+1))-L;if(t==8&&q==0)for(auto&x:a)x=-L;sort(a.begin(),a.end());for(auto x:a)printf("%lld ",x);puts("");}}
