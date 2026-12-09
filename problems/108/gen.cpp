#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*108+43);
 if(t==1){puts("8 4\n0 1 1 2 2 3 5 5\n7 8\n4 8\n6 8\n3 3");return 0;}
 int n=t==2?1:t<=4?10:t<=6?1000:100000;int q=t==2?1:t<=4?10:t<=6?1000:100000;
 vector<int>perm(n);iota(perm.begin(),perm.end(),1);shuffle(perm.begin(),perm.end(),r);vector<int>p(n+1,0);
 for(int i=1;i<n;i++){int j;if(t==8||t==10)j=i-1;else if(t==9)j=max(0,i-1-(int)(r()%2));else j=r()%i;p[perm[i]]=perm[j];}
 printf("%d %d\n",n,q);for(int i=1;i<=n;i++)printf("%d%c",p[i],i<n?' ':'\n');for(int i=0;i<q;i++)printf("%d %d\n",(int)(r()%n+1),(int)(r()%n+1));}
