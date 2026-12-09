#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*106+37);
 if(t==1){puts("7\n2 0 2 1 1 3 4");return 0;}
 int n=t==2?1:t<=4?10:t<=6?1000:100000;
 vector<int>perm(n);iota(perm.begin(),perm.end(),1);shuffle(perm.begin(),perm.end(),r);vector<int>p(n+1,0);
 for(int i=1;i<n;i++){int j;if(t==8||t==10)j=i-1;else if(t==9)j=0;else j=r()%i;p[perm[i]]=perm[j];}
 printf("%d\n",n);for(int i=1;i<=n;i++)printf("%d%c",p[i],i<n?' ':'\n');}
